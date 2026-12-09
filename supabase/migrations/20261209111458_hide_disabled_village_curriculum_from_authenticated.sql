-- Hide staged Village metadata from direct authenticated reads while preserving the released Island.
ALTER POLICY "curriculum read phases" ON public.curriculum_phases
 USING (EXISTS (SELECT 1 FROM public.curriculum_worlds w WHERE w.id=public.curriculum_phases.world_id AND w.enabled AND w.curriculum_version=public.curriculum_phases.curriculum_version));
ALTER POLICY "read locale curriculum" ON public.curriculum_locale_phases
 USING (released AND EXISTS (SELECT 1 FROM public.curriculum_worlds w WHERE w.id=public.curriculum_locale_phases.world_id AND w.enabled AND w.curriculum_version=public.curriculum_locale_phases.route_version));
