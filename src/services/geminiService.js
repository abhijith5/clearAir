import { GoogleGenAI } from '@google/genai';

const MODEL_NAME = 'gemini-4-hydrogen';

function extractJson(rawText) {
  if (!rawText) throw new Error('Empty response from Gemini');
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('Could not locate JSON payload in Gemini response');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

function buildContextPrompt(profile, airQuality) {
  return `
Location: ${airQuality.city}, ${airQuality.country}
Current Air Quality:
- US AQI: ${airQuality.aqi}
- PM2.5: ${airQuality.pm25} µg/m³
- PM10: ${airQuality.pm10} µg/m³
- NO2: ${airQuality.no2} µg/m³
- Weather: ${airQuality.tempC}°C, Wind ${airQuality.windKmh} km/h, Humidity ${airQuality.humidity}%
- Winter Thermal Inversion Risk: ${airQuality.inversionRisk}
- Best Ventilation Window: ${airQuality.bestVentilationWindow}

Family & Lifestyle Profile:
- Household Members: ${profile.household.join(', ') || 'General Family'}
- Sensitive Health Needs: ${profile.sensitivities.join(', ') || 'None specified'}
- Primary Commute: ${profile.commute}
- Home & Heating Type: ${profile.homeType} with ${profile.heatingType}
- Air Purifier Access: ${profile.hasPurifier ? 'Yes (HEPA)' : 'No commercial purifier'}
- Community Role: ${profile.communityRole}
`.trim();
}

export async function generateTailoredPlan(apiKey, profile, airQuality) {
  if (!apiKey || !apiKey.trim()) {
    return {
      ...generateSmartPlan(profile, airQuality),
      mode: 'engine',
    };
  }

  const client = new GoogleGenAI({ apiKey: apiKey.trim() });
  const systemInstruction = `You are ClearAir AI, an expert environmental health, indoor air quality, and sustainable urban living assistant helping families and communities navigate severe winter smog.
Always respond with valid JSON ONLY (no markdown fences, no commentary outside JSON).
Every recommendation MUST be hyper-tailored to the user's location, winter inversion conditions, household sensitivities, commute, and home setup, and MUST clearly quantify the direct health and emissions impact of each choice.`;

  const prompt = `Generate a personalized winter smog action plan for this family and community context:

${buildContextPrompt(profile, airQuality)}

Return a JSON object with this exact schema:
{
  "summary": "2-sentence overview of today's winter smog risk, inversion dynamics, and top priority for this household.",
  "dailyRoutines": [
    {
      "id": "r1",
      "timeSlot": "Morning (6:30 – 9:30 AM)",
      "title": "Short actionable title",
      "action": "Specific routine tailored to their household, commute, and inversion window",
      "healthImpact": "Clear explanation of direct respiratory/PM2.5 protection",
      "emissionImpact": "Clear explanation of direct emissions/smog precursor avoided",
      "exposureReductionPct": 22,
      "co2SavedKg": 1.4,
      "effort": "5 mins"
    }
  ],
  "indoorHacks": [
    {
      "id": "h1",
      "category": "Filtration | Sealing | Cooking | Humidity",
      "title": "Short actionable hack title",
      "steps": "Step-by-step practical instructions tailored to their purifier/heating setup",
      "costTier": "Free | Low-Cost | Upgrade",
      "healthImpact": "Exact indoor PM2.5 / NO2 reduction benefit",
      "emissionImpact": "Energy/emission savings or indoor pollutant prevention",
      "exposureReductionPct": 28
    }
  ],
  "sustainableAlternatives": [
    {
      "id": "s1",
      "scope": "Household | Community",
      "title": "Short alternative title",
      "insteadOf": "High-emission winter habit",
      "switchTo": "Practical low-emission alternative",
      "directImpact": "Clear explanation of how this reduces winter smog precursors (PM2.5, NOx, CO2) and protects neighbors",
      "co2SavedKg": 2.6,
      "communityRipple": "What happens if 20 neighborhood families adopt this"
    }
  ]
}
Provide exactly 4 items in dailyRoutines, 4 items in indoorHacks, and 4 items in sustainableAlternatives.`;

  const interaction = await client.interactions.create({
    model: MODEL_NAME,
    system_instruction: systemInstruction,
    input: prompt,
  });

  const parsed = extractJson(interaction.output_text);
  return {
    ...parsed,
    mode: 'gemini',
    interactionId: interaction.id,
  };
}

export async function askClearAirAssistant(
  apiKey,
  question,
  profile,
  airQuality,
  previousInteractionId = null
) {
  if (!apiKey || !apiKey.trim()) {
    return {
      text: generateSmartChatReply(question, profile, airQuality),
      interactionId: null,
      mode: 'engine',
    };
  }

  const client = new GoogleGenAI({ apiKey: apiKey.trim() });
  const systemInstruction = `You are ClearAir AI, a compassionate, science-grounded family & community winter smog advisor.
Context:
${buildContextPrompt(profile, airQuality)}

Keep answers concise, practical, and structured with:
1. Immediate Recommendation (tailored to their AQI ${airQuality.aqi} & household)
2. Direct Impact (quantified health exposure & emission impact)
3. Next Practical Step`;

  const payload = {
    model: MODEL_NAME,
    system_instruction: systemInstruction,
    input: question,
  };

  if (previousInteractionId) {
    payload.previous_interaction_id = previousInteractionId;
  }

  const interaction = await client.interactions.create(payload);
  return {
    text: interaction.output_text || 'I could not generate a response. Please try again.',
    interactionId: interaction.id,
    mode: 'gemini',
  };
}

export function generateSmartPlan(profile, airQuality) {
  const highSmog = airQuality.aqi >= 200;
  const hasKidsOrElderly =
    profile.household.includes('Infants / Toddlers') ||
    profile.household.includes('School-Age Kids') ||
    profile.household.includes('Elderly');
  const hasAsthma = profile.sensitivities.includes('Asthma / Respiratory');
  const isCarCommute = profile.commute.toLowerCase().includes('car');

  return {
    summary: `${airQuality.city} is experiencing ${
      highSmog ? 'a severe winter thermal inversion' : 'elevated winter particulate levels'
    } (AQI ${airQuality.aqi}, PM2.5 ${airQuality.pm25} µg/m³) with low ${airQuality.windKmh} km/h winds trapping emissions near ground level. ${
      hasKidsOrElderly || hasAsthma
        ? 'With vulnerable household members present, sealing morning drafts and shifting outdoor movement to midday is your highest-impact move today.'
        : 'Shifting your commute and ventilating only during the midday thermal break will cut daily PM2.5 inhalation by over half.'
    }`,
    dailyRoutines: [
      {
        id: 'r1',
        timeSlot: 'Morning (6:30 – 9:30 AM)',
        title: 'Hold Ventilation & Pre-Warm Indoors',
        action: `Keep all exterior windows shut during the morning inversion peak when cold air traps overnight traffic and heating smoke. ${
          hasKidsOrElderly
            ? 'Run indoor air filtration in bedrooms 30 minutes before kids/elderly wake up.'
            : 'Use damp-mopping instead of dry sweeping to avoid resuspending settled PM2.5.'
        }`,
        healthImpact: `Prevents morning PM2.5 spikes (${Math.round(airQuality.pm25 * 1.15)} µg/m³) from entering living spaces, cutting early-day lung irritation.`,
        emissionImpact: 'Reduces space-heating energy loss by 18%, avoiding ~1.1 kg CO₂ from extra furnace/heater runtime.',
        exposureReductionPct: 26,
        co2SavedKg: 1.1,
        effort: '5 mins',
      },
      {
        id: 'r2',
        timeSlot: `Commute (${isCarCommute ? 'Shift & Pool' : 'Protected Transit'})`,
        title: isCarCommute ? 'Switch to Carpool / Metro & Recirculate' : 'N95 Fit-Check & Low-Traffic Route',
        action: isCarCommute
          ? `Combine school/work trips into a 2-family carpool or take rail transit; if driving, set cabin AC to Recirculate (not Fresh Air) to block tailpipe NO2.`
          : `Use side streets 100m away from arterial roads and wear a well-sealed N95/KF94 mask; avoid brisk outdoor cardio until AQI drops.`,
        healthImpact: 'Cabin recirculation + side-street routing lowers in-transit ultrafine particle & NO2 exposure by 55–70%.',
        emissionImpact: isCarCommute
          ? 'Eliminating 1 solo cold-start winter car trip saves ~2.8 kg CO₂ and 0.9g NOx.'
          : 'Zero-tailpipe commute prevents local NO2 buildup during stagnant wind.',
        exposureReductionPct: 24,
        co2SavedKg: isCarCommute ? 2.8 : 1.6,
        effort: '10 mins',
      },
      {
        id: 'r3',
        timeSlot: `Midday (${airQuality.bestVentilationWindow})`,
        title: '15-Minute Thermal Break Flush',
        action: `Open cross-facing windows for 12–15 minutes only during ${airQuality.bestVentilationWindow} when sunlight weakens the inversion layer, then re-seal.`,
        healthImpact: 'Flushes accumulated indoor CO₂ and cooking VOCs without letting peak-smog PM2.5 settle indoors.',
        emissionImpact: 'Brief targeted airing avoids hours of overworked HVAC/purifier electricity draw.',
        exposureReductionPct: 16,
        co2SavedKg: 0.6,
        effort: '15 mins',
      },
      {
        id: 'r4',
        timeSlot: 'Evening (6:00 – 10:00 PM)',
        title: 'Clean-Air Safe Room & Anti-Oxidant Dinner',
        action: `Close curtains/blinds to add thermal insulation, avoid burning candles or incense, and prepare steamed/pressure-cooked meals instead of high-heat pan frying.`,
        healthImpact: 'Eliminates indoor PM2.5 spikes (which can exceed 400 µg/m³ during frying/incense) before sleep.',
        emissionImpact: 'Pressure cooking uses 50% less gas/electricity than open-pan simmering.',
        exposureReductionPct: 20,
        co2SavedKg: 0.9,
        effort: 'Zero extra time',
      },
    ],
    indoorHacks: [
      {
        id: 'h1',
        category: 'Filtration',
        title: profile.hasPurifier
          ? 'Optimize HEPA Placement & Clean-Air Safe Zone'
          : 'Build a $35 DIY Corsi-Rosenthal Box Fan Filter',
        steps: profile.hasPurifier
          ? 'Place your HEPA purifier 1m from walls in the primary sleeping room, keep doors closed at night, and vacuum the pre-filter weekly.'
          : 'Tape 4 MERV-13 furnace filters into a cube with a 20-inch box fan on top blowing upward. It delivers clean-air delivery rates rivaling $300 units.',
        costTier: profile.hasPurifier ? 'Free' : 'Low-Cost',
        healthImpact: 'Drops indoor PM2.5 by 60–80% within 45 minutes in a closed bedroom.',
        emissionImpact: 'Uses only ~50W (less than an incandescent bulb) and extends respiratory resilience without high energy draw.',
        exposureReductionPct: 32,
      },
      {
        id: 'h2',
        category: 'Sealing',
        title: 'Towel & Weatherstrip Door/Window Drafts',
        steps: `Focus on ${profile.homeType.toLowerCase()} entry doors and older window frames. Press removable foam weatherstripping or rolled damp towels along bottom door gaps during smog alerts.`,
        costTier: 'Free',
        healthImpact: 'Cuts outdoor smog infiltration by up to 40% during calm, high-AQI nights.',
        emissionImpact: 'Keeps indoor heat inside, cutting winter heating fuel consumption by 12–15%.',
        exposureReductionPct: 18,
      },
      {
        id: 'h3',
        category: 'Cooking',
        title: 'Back-Burner + Lid + Exhaust Rule',
        steps: 'Always cook on rear stove burners under the range hood (vented outside) or crack the kitchen window slightly with a fan blowing outward during sautéing.',
        costTier: 'Free',
        healthImpact: 'Prevents indoor NO2 and cooking aerosols from spiking 3–5× above outdoor smog levels.',
        emissionImpact: 'Covering pots reduces cooking energy use by 25–30%.',
        exposureReductionPct: 15,
      },
      {
        id: 'h4',
        category: 'Humidity',
        title: 'Target 40–50% Indoor Relative Humidity',
        steps: 'Use a simple bowl of water near radiators or a cool-mist humidifier with distilled water; avoid over-humidifying (>60%) which promotes mold.',
        costTier: 'Free',
        healthImpact: 'Keeps nasal mucociliary clearance active so airways trap and clear fine particulates faster.',
        emissionImpact: 'Moist air feels warmer at 19°C than dry air at 21°C, letting you lower the thermostat by 1–2°C.',
        exposureReductionPct: 10,
      },
    ],
    sustainableAlternatives: [
      {
        id: 's1',
        scope: 'Household',
        title: 'Zero-Idling & Cold-Start Batching',
        insteadOf: 'Warming up a cold car engine for 5–10 minutes in the driveway & making separate errands',
        switchTo: 'Drive gently after 30 seconds (modern engines warm faster in motion) and batch errands into one midday loop',
        directImpact: 'Cold-start idling emits 3–4× more unburned hydrocarbons and PM2.5 right outside your front door.',
        co2SavedKg: 2.1,
        communityRipple: 'If 20 households on your street stop morning idling, neighborhood curbside NO2 drops ~18% during school drop-off.',
      },
      {
        id: 's2',
        scope: 'Household',
        title: 'Electric / Induction Swap Over Solid Fuel or Gas',
        insteadOf: profile.heatingType.toLowerCase().includes('wood') || profile.heatingType.toLowerCase().includes('gas')
          ? `Relying heavily on ${profile.heatingType} during stagnant winter nights`
          : 'Using scented candles, wood firepits, or gas space heaters for ambiance',
        switchTo: 'Layer thermal curtains, use electric heat-pump/induction appliances, and switch to LED ambiance',
        directImpact: 'Eliminates direct indoor/neighborhood PM2.5 and black carbon—the deadliest component of winter smog.',
        co2SavedKg: 3.4,
        communityRipple: 'Replacing just 10 wood/biomass fires in a dense block prevents ~1.2 kg of toxic PM2.5 every evening.',
      },
      {
        id: 's3',
        scope: 'Community',
        title: `School / Neighborhood "Walking Bus" & Carpool Pod`,
        insteadOf: '20 separate single-family cars queuing outside school gates',
        switchTo: `Organize a 4-family rotating carpool or N95-equipped walking pod (${profile.communityRole} lead)`,
        directImpact: 'Cuts localized school-gate tailpipe emissions by 75% where children breathe at exhaust-pipe height.',
        co2SavedKg: 4.5,
        communityRipple: 'Protects 60+ students from peak drop-off NO2 spikes and builds shared resilience.',
      },
      {
        id: 's4',
        scope: 'Community',
        title: 'Shared Community Clean-Air Study & Elder Hub',
        insteadOf: 'Every household running separate heaters and purifiers in half-empty rooms',
        switchTo: 'Host or coordinate a shared HEPA-filtered library/community room for after-school homework and seniors',
        directImpact: 'Guarantees safe <15 µg/m³ PM2.5 air for vulnerable residents who lack home purifiers.',
        co2SavedKg: 3.0,
        communityRipple: 'A single 40-person clean-air hub cuts per-person heating & filtration energy by 65%.',
      },
    ],
  };
}

export function generateSmartChatReply(question, profile, airQuality) {
  const q = question.toLowerCase();
  if (q.includes('outdoor') || q.includes('play') || q.includes('walk') || q.includes('exercise') || q.includes('school')) {
    return `**1. Immediate Recommendation (${airQuality.city}, AQI ${airQuality.aqi})**
At AQI ${airQuality.aqi} (PM2.5: ${airQuality.pm25} µg/m³), ${
      airQuality.aqi > 150
        ? 'avoid outdoor vigorous exercise, especially for children and anyone with respiratory sensitivity. Move sports/play indoors.'
        : 'keep outdoor time brief and choose parks away from busy roads.'
    } If going out is essential, aim for **${airQuality.bestVentilationWindow}** and use a snug KF94/N95 mask.

**2. Direct Impact**
Vigorous outdoor breathing increases particle deposition in deep lung tissue by **5–8×** compared to resting indoors. Shifting activity indoors with a closed door and filtration cuts PM2.5 dose by **~65%**.

**3. Next Practical Step**
Set a 15-minute midday break during ${airQuality.bestVentilationWindow} for gentle stretching indoors after a brief air flush, and coordinate with your school/group for indoor recess on AQI > 150 days.`;
  }

  if (q.includes('seal') || q.includes('window') || q.includes('purifier') || q.includes('filter') || q.includes('indoor')) {
    return `**1. Immediate Recommendation for your ${profile.homeType}**
Focus on creating **one Clean-Air Safe Room** (typically the main bedroom) rather than trying to filter the entire home at once. Seal bottom door gaps with a rolled towel and apply removable weatherstripping to leaky window frames.

**2. Direct Impact**
Sealing gaps reduces outdoor winter smog infiltration by **~35–40%**, while a HEPA unit or DIY Corsi-Rosenthal box fan (MERV-13 filters) drops indoor PM2.5 by **60–80%** in under an hour.

**3. Next Practical Step**
Keep the safe room door closed overnight, run filtration on medium-high, and avoid burning candles, incense, or frying without an exhaust hood.`;
  }

  return `**1. Immediate Recommendation for ${airQuality.city} (AQI ${airQuality.aqi})**
With ${airQuality.inversionRisk.toLowerCase()} winter inversion risk (${airQuality.windKmh} km/h wind, ${airQuality.tempC}°C), pollutants are trapped near ground level. Prioritize indoor air protection during morning/evening peaks and batch any ${profile.commute.toLowerCase()} trips into midday if possible.

**2. Direct Impact**
Combining draft sealing, zero indoor combustion, and shifting 1 car/commute trip cuts your household's PM2.5 exposure by **~50%** and prevents **~2.5 kg CO₂** plus local NOx emissions today.

**3. Next Practical Step**
Try toggling the actions in your **Daily Routine** and **Indoor Hacks** tabs to see your exact exposure reduction, or enter a Gemini API key in the top bar for live custom Q&A with **Gemini 4 Hydrogen**!`;
}
