-- Restrict participants SELECT visibility to authenticated users in the same draw or admins

-- 1) Helper function to safely check membership without RLS recursion
CREATE OR REPLACE FUNCTION public.user_in_draw(_user_id uuid, _draw_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.participants p
    WHERE p.user_id = _user_id
      AND p.draw_id = _draw_id
  );
$$;

-- 2) Drop overly permissive public-read policy
DROP POLICY IF EXISTS "Everyone can view participants of active draws" ON public.participants;

-- 3) Create scoped SELECT policy
CREATE POLICY "Users can view participants in their draws"
ON public.participants
FOR SELECT
USING (
  public.user_in_draw(auth.uid(), draw_id)
  OR public.has_role(auth.uid(), 'admin'::app_role)
);
