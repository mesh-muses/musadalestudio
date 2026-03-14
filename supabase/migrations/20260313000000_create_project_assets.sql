-- Create project_assets table
CREATE TABLE IF NOT EXISTS public.project_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('media', 'link')),
    url TEXT NOT NULL,
    title TEXT, -- Used for external links
    mime_type TEXT, -- Used for media files
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.project_assets ENABLE ROW LEVEL SECURITY;

-- Policies for project_assets

-- SELECT: Public can view assets if the project is 'out_for_call' or 'completed'
-- Owners and collaborators can view all assets of their projects
CREATE POLICY "Public can view assets of public projects, owners view all"
ON public.project_assets
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = project_assets.project_id
        AND (
            p.status IN ('out_for_call', 'completed') OR
            p.user_id = auth.uid() OR
            EXISTS (SELECT 1 FROM public.project_members pm WHERE pm.project_id = p.id AND pm.user_id = auth.uid())
        )
    )
);

-- INSERT/UPDATE/DELETE: Only owners and collaborators can manage assets
CREATE POLICY "Owners and collaborators can manage assets"
ON public.project_assets
FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = project_assets.project_id
        AND (
            p.user_id = auth.uid() OR
            EXISTS (SELECT 1 FROM public.project_members pm WHERE pm.project_id = p.id AND pm.user_id = auth.uid())
        )
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = project_assets.project_id
        AND (
            p.user_id = auth.uid() OR
            EXISTS (SELECT 1 FROM public.project_members pm WHERE pm.project_id = p.id AND pm.user_id = auth.uid())
        )
    )
);

-- Ensure Storage bucket exists (Note: This might need manual step or supabase-cli, 
-- but we can attempt to insert into storage.buckets if permissions allow)
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-assets', 'project-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies for project-assets bucket
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'project-assets' );

CREATE POLICY "Authenticated users can upload assets"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'project-assets' AND
    auth.role() = 'authenticated'
);

CREATE POLICY "Users can update/delete their own assets"
ON storage.objects FOR ALL
USING ( bucket_id = 'project-assets' AND auth.uid() = owner )
WITH CHECK ( bucket_id = 'project-assets' AND auth.uid() = owner );
