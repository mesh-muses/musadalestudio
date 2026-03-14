-- 1. Alter Projects table
ALTER TABLE public.projects 
  DROP CONSTRAINT IF EXISTS projects_status_check;

ALTER TABLE public.projects 
  ADD COLUMN IF NOT EXISTS brief TEXT,
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS checklist JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS moodboard JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS crew_requirements JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS resource_requirements JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS assets JSONB DEFAULT '[]'::jsonb,
  ALTER COLUMN status SET DEFAULT 'planning';

-- Map any existing old statuses to new ones
UPDATE public.projects SET status = 'ongoing' WHERE status = 'in_progress';
UPDATE public.projects SET status = 'completed' WHERE status = 'finished';

-- Add new constraint
ALTER TABLE public.projects
  ADD CONSTRAINT projects_status_check 
  CHECK (status IN ('planning', 'ongoing', 'out_for_call', 'completed'));

-- 2. Create Project Members table (for "other muses who can collaborate")
CREATE TABLE IF NOT EXISTS public.project_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'collaborator' CHECK (role IN ('collaborator', 'viewer')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);

-- Enable RLS for Project Members
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;

-- Project Members Policies
CREATE POLICY "Members can view project members"
  ON public.project_members
  FOR SELECT
  USING (
    project_id IN (
      SELECT id FROM public.projects WHERE user_id = auth.uid() OR
      id IN (SELECT project_id FROM public.project_members WHERE user_id = auth.uid())
    ) OR
    EXISTS (SELECT 1 FROM public.projects WHERE id = project_members.project_id AND status IN ('out_for_call', 'completed'))
  );

CREATE POLICY "Project owners can manage members"
  ON public.project_members
  FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.projects WHERE id = project_members.project_id AND user_id = auth.uid())
  );

-- 3. Update Projects Policies

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view projects" ON public.projects;
DROP POLICY IF EXISTS "Users can create own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can update own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON public.projects;

-- Recreate policies for projects

-- SELECT: Public can view out_for_call and completed. Owners/collaborators can view everything.
CREATE POLICY "Public can view completed/out_for_call, owners/collabs view all"
  ON public.projects
  FOR SELECT
  USING (
    status IN ('out_for_call', 'completed') OR
    auth.uid() = user_id OR
    EXISTS (SELECT 1 FROM public.project_members WHERE project_id = projects.id AND user_id = auth.uid())
  );

-- INSERT: User can create their own project
CREATE POLICY "Users can create own projects"
  ON public.projects
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE: Owner and Collaborators can update the project
CREATE POLICY "Owners and collaborators can update projects"
  ON public.projects
  FOR UPDATE
  USING (
    auth.uid() = user_id OR
    EXISTS (SELECT 1 FROM public.project_members WHERE project_id = projects.id AND user_id = auth.uid())
  );

-- DELETE: Only Owner can delete
CREATE POLICY "Only owners can delete projects"
  ON public.projects
  FOR DELETE
  USING (auth.uid() = user_id);
