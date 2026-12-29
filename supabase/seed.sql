-- ==============================================================================
-- DEVELOPMENT-ONLY FICTIONAL SEED DATA
-- NEVER run against a live production database.
-- All names, events, results and contacts are fictional demo placeholders.
-- ==============================================================================

INSERT INTO public.site_settings (key, value, is_public) VALUES
(
  'contact',
  '{
    "organization_name": "VELOX MOTORSPORT",
    "tagline": "Built for the Limit. Engineered to Win.",
    "email": "contact@velox-demo.example",
    "b2b_email": "partnerships@velox-demo.example",
    "phone": "+91 98000 00000",
    "whatsapp_number": "919800000000",
    "location": "Coimbatore & Chennai Motorsport Corridor, India",
    "privacy_notice": "Your enquiry details are used strictly to respond to your request and are never sold or shared with third parties. Demo mode stores submissions locally for presentation purposes.",
    "socials": {
      "instagram": "https://instagram.com",
      "youtube": "https://youtube.com",
      "x": "https://x.com",
      "linkedin": "https://linkedin.com"
    }
  }'::jsonb,
  true
),
(
  'about',
  '{
    "headline": "Engineering Pace. Building Champions.",
    "intro": "Velox Motorsport is a fictional demonstration racing organisation showcasing how an international-calibre championship, GT endurance and driver development platform operates digitally.",
    "history": "Founded as a concept racing collective for this demo, the programme illustrates a structured progression ladder from junior karting and academy coaching through national formula championships and international endurance campaigns.",
    "mission": "To deliver disciplined racing engineering, transparent talent development and commercially compelling motorsport partnerships.",
    "vision": "To build a benchmark motorsport platform uniting competitive excellence, precision telemetry-led coaching and enduring brand collaborations.",
    "philosophy": "Every millisecond is earned in preparation. Speed on Sunday begins with structural rigor, data literacy, physical conditioning and calm execution under pressure.",
    "values": [
      {"title": "Precision", "description": "Zero-compromise preparation across setup, logistics and race-day decision making."},
      {"title": "Accountability", "description": "Clear performance benchmarks for engineers, coaches and drivers alike."},
      {"title": "Progression", "description": "A structured ladder moving emerging drivers from track days to championship grids."},
      {"title": "Integrity", "description": "Respect for regulations, sporting fairness and long-term partner trust."}
    ],
    "milestones": [
      {"year": "2021", "title": "Programme Concept (Demo)", "description": "Initial two-car national touring entry and private test programme launched."},
      {"year": "2023", "title": "Driver Academy Formed (Demo)", "description": "Structured coaching calendar with simulator review and trackside debriefs."},
      {"year": "2025", "title": "GT3 Endurance Expansion (Demo)", "description": "Entered regional endurance rounds with dedicated night-stint operations."},
      {"year": "2026", "title": "Multi-Class Grid (Demo)", "description": "Unified open-wheel, GT3 and development calendar managed through one CMS."}
    ],
    "leadership": [
      {"name": "Vikram Deshmukh (Demo)", "role": "Team Principal", "bio": "Oversees sporting operations, championship entries and long-term programme strategy."},
      {"name": "Ananya Krishnan (Demo)", "role": "Chief Race Engineer", "bio": "Leads vehicle dynamics, setup correlation and race-weekend execution."},
      {"name": "David Lindholm (Demo)", "role": "Head of Driver Development", "bio": "Designs physical conditioning, racecraft and simulator training blocks."}
    ],
    "championship_initiatives": "Competitive entries spanning regional open-wheel rounds, sprint touring heats and long-format endurance races with full pre-event testing and post-race reporting.",
    "training_initiatives": "Seasonal track-day camps, wet-weather control clinics, data-trace workshops and intensive academy evaluation weekends tailored for aspiring racers."
  }'::jsonb,
  true
)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();

-- Note: For full 8 drivers / 10 events / 30 results / 20 media / 8 articles seed
-- during demo presentation, APP_MODE=demo automatically hydrates the exact
-- matching dataset from src/lib/data/demo-seed.ts.
