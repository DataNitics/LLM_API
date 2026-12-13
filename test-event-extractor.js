const API_URL =
  process.env.EVENT_API_URL || "http://localhost:3000/api/event/extract";

const samples = [
  {
    name: "Clean event input",
    eventText:
      "Intro to Git & GitHub Workshop on Friday, 15 March 2026 at 4:00 PM in Seminar Hall B. Entry fee: Rs 50. Topics: git, github, version control.",
  },
  {
    name: "Messy WhatsApp-style input (missing venue & fee)",
    eventText:
      "GUYS!! 🚨 HackIndia Mini Sprint coming soon!! pls share in ur class grps 🔥 coding + chai + mentors, maybe next sat?? dm Rohit for deets, reg link closing fast!! #hackathon #coding #campus",
  },
];

for (const sample of samples) {
  console.log(`\n=== ${sample.name} ===`);
  console.log(`Input: ${sample.eventText}`);

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventText: sample.eventText }),
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log("Response:", JSON.stringify(data, null, 2));

    if (data?.event && data.event.fee_rupees === null) {
      console.log('UI note: Display "Fee not mentioned" (do not treat null as 0).');
    }
  } catch (error) {
    console.error(`Request failed: ${error.message}`);
  }
}
