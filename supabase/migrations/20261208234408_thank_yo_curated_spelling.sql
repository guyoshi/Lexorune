insert into lexorune_private.island_minor_spelling(entered,canonical,language) values ('thank yo','thank you','en') on conflict (entered,canonical) do nothing;
