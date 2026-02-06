import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface WebsiteSection {
    id: string;
    page_id: string;
    title: string;
    content: string;
    image_urls: string[];
    alignment: 'left' | 'center' | 'right';
    order_index: number;
}

export function useCMS(pageSlug: string) {
    const [sections, setSections] = useState<WebsiteSection[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let pageId: string | null = null;

        const setupCMS = async () => {
            setLoading(true);
            try {
                // 1. Get page ID from slug
                const { data: pageData, error: pageError } = await ((supabase as any)
                    .from('website_pages')
                    .select('id')
                    .eq('slug', pageSlug)
                    .single());

                if (pageError || !pageData) {
                    console.error(`Page not found: ${pageSlug}`, pageError);
                    setLoading(false);
                    return;
                }

                pageId = pageData.id;

                // 2. Initial fetch of sections
                const { data: sectionData, error: sectionError } = await ((supabase as any)
                    .from('website_sections')
                    .select('*')
                    .eq('page_id', pageId)
                    .order('order_index'));

                if (sectionError) {
                    console.error("Error fetching sections:", sectionError);
                } else {
                    setSections(sectionData || []);
                }

                setLoading(false);

                // 3. Real-time subscription
                const channel = (supabase as any)
                    .channel(`cms-${pageSlug}`)
                    .on(
                        'postgres_changes',
                        {
                            event: '*',
                            schema: 'public',
                            table: 'website_sections',
                            filter: `page_id=eq.${pageId}`
                        },
                        (payload: any) => {
                            console.log("Real-time CMS update:", payload);
                            if (payload.eventType === 'INSERT') {
                                setSections(prev => [...prev, payload.new as WebsiteSection].sort((a, b) => a.order_index - b.order_index));
                            } else if (payload.eventType === 'UPDATE') {
                                setSections(prev => prev.map(s => s.id === payload.new.id ? payload.new as WebsiteSection : s).sort((a, b) => a.order_index - b.order_index));
                            } else if (payload.eventType === 'DELETE') {
                                setSections(prev => prev.filter(s => s.id !== payload.old.id));
                            }
                        }
                    )
                    .subscribe();

                return () => {
                    supabase.removeChannel(channel);
                };
            } catch (err) {
                console.error("CMS Hook Error:", err);
                setLoading(false);
            }
        };

        setupCMS();
    }, [pageSlug]);

    return { sections, loading };
}
