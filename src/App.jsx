import React, { useMemo, useState } from "react";

const initialComps = [
  {
    id: 1,
    name: "Elm Court Apts #4B",
    distance: "0.3 mi",
    beds: 2,
    baths: 2,
    sqft: 1080,
    rent: 3180,
    match: 94,
    notes: ["Same school zone", "Similar walkability", "Quieter street"],
    included: true,
  },
  {
    id: 2,
    name: "Parkside Lofts #208",
    distance: "0.7 mi",
    beds: 2,
    baths: 2,
    sqft: 1125,
    rent: 3340,
    match: 89,
    notes: ["Near park", "Newer interiors", "Higher retail access"],
    included: true,
  },
  {
    id: 3,
    name: "Oak & 6th #12",
    distance: "0.5 mi",
    beds: 2,
    baths: 1,
    sqft: 1010,
    rent: 3010,
    match: 82,
    notes: ["Smaller bath count", "Higher road noise", "Recent lease"],
    included: true,
  },
  {
    id: 4,
    name: "Riverbend #7C",
    distance: "1.1 mi",
    beds: 2,
    baths: 2,
    sqft: 1160,
    rent: 3260,
    match: 77,
    notes: ["Flood-risk adjustment", "Different street type", "Good transit"],
    included: true,
  },
];

const locationFactors = [
  { label: "School quality", value: 85, detail: "Top-rated elementary zone" },
  { label: "Road noise", value: -60, detail: "Moderate traffic corridor" },
  { label: "Nearby shops", value: 45, detail: "Grocery and cafes within 8 minutes" },
  { label: "Flood risk", value: -40, detail: "Low-medium historical risk" },
  { label: "Parks", value: 35, detail: "Two parks within 0.6 miles" },
];

export default function App() {
  const [comps, setComps] = useState(initialComps);
  const [question, setQuestion] = useState("");
  const [adjustment, setAdjustment] = useState(0);
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "I found 4 comparable rentals. The recommendation uses lease history, property similarity, and neighborhood factors.",
    },
  ]);

  const includedComps = comps.filter((comp) => comp.included);

  const avgCompRent = useMemo(() => {
    if (includedComps.length === 0) return 0;
    const total = includedComps.reduce((sum, comp) => sum + comp.rent, 0);
    return Math.round(total / includedComps.length);
  }, [includedComps]);

  const localFactorTotal = locationFactors.reduce((sum, factor) => sum + factor.value, 0);
  const recommendedRent = avgCompRent + localFactorTotal + adjustment;

  function toggleComp(id) {
    const comp = comps.find((item) => item.id === id);
    const removing = comp?.included;

    setComps((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, included: !item.included } : item
      )
    );

    if (removing) {
      setAdjustment((prev) => prev - 25);
      setMessages((prev) => [
        ...prev,
        { sender: "user", text: `Remove ${comp.name} from the recommendation.` },
        {
          sender: "ai",
          text: "Removed. I recalculated the price using the remaining comparable properties and stored this as analyst feedback.",
        },
      ]);
    } else {
      setAdjustment((prev) => prev + 25);
      setMessages((prev) => [
        ...prev,
        { sender: "user", text: `Restore ${comp.name}.` },
        {
          sender: "ai",
          text: "Restored. The comparable is included again and the recommendation has been updated.",
        },
      ]);
    }
  }

  function sendQuestion(text = question) {
    const trimmed = text.trim();
    if (!trimmed) return;

    setMessages((prev) => [
      ...prev,
      { sender: "user", text: trimmed },
      {
        sender: "ai",
        text: "I reviewed the pricing logic and reweighted comparable similarity, road-noise impact, and school-zone relevance. The recommendation has been adjusted slightly.",
      },
    ]);

    setAdjustment((prev) => prev - 15);
    setQuestion("");
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <div className="eyebrow">AI-assisted pricing workspace</div>
          <h1>AI-Powered Rental Pricing Tool</h1>
          <p>
            A pricing analyst can review explainable comparable properties,
            ask questions, adjust comps, and approve a fair rental price.
          </p>
        </div>
        <button className="primaryButton">Save recommendation</button>
      </header>

      <main className="layout">
        <section className="leftColumn">
          <div className="card">
            <div className="cardHeader">
              <div>
                <h2>Target property</h2>
                <p className="muted">1420 Maple Ave, Unit 5A</p>
              </div>
              <span className="statusPill">Ready</span>
            </div>

            <div className="propertyStats">
              <div>2 Beds</div>
              <div>2 Baths</div>
              <div>1,095 sqft</div>
            </div>

            <div className="priceBox">
              <p>AI recommended rent</p>
              <h3>${recommendedRent.toLocaleString()} <span>/ month</span></h3>
              <p>
                Suggested range: ${(recommendedRent - 90).toLocaleString()} – $
                {(recommendedRent + 120).toLocaleString()}
              </p>
            </div>

            <div className="miniStats">
              <span>Confidence: 86%</span>
              <span>Rule price: $3,120</span>
            </div>
          </div>

          <div className="card">
            <h2>Location factor adjustments</h2>
            <div className="factorList">
              {locationFactors.map((factor) => (
                <div className="factor" key={factor.label}>
                  <div>
                    <strong>{factor.label}</strong>
                    <p>{factor.detail}</p>
                  </div>
                  <span className={factor.value >= 0 ? "positive" : "negative"}>
                    {factor.value >= 0 ? "+" : "-"}${Math.abs(factor.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="middleColumn">
          <div className="card">
            <div className="cardHeader">
              <h2>Comparable properties</h2>
              <span className="muted">{includedComps.length} included</span>
            </div>

            <div className="mapMock">
              <div className="targetDot">Target</div>
              {comps.map((comp, index) => (
                <div
                  key={comp.id}
                  className={comp.included ? "compDot" : "removedDot"}
                  style={{
                    left: `${18 + index * 18}%`,
                    top: `${26 + (index % 2) * 36}%`,
                  }}
                  title={comp.name}
                />
              ))}
              <span className="mapLabel">Map view: target + recommended comps</span>
            </div>

            <div className="compList">
              {comps.map((comp) => (
                <div className={comp.included ? "compCard" : "compCard removed"} key={comp.id}>
                  <div className="cardHeader">
                    <div>
                      <h3>{comp.name}</h3>
                      <p className="muted">
                        {comp.distance} • {comp.beds}bd/{comp.baths}ba •{" "}
                        {comp.sqft} sqft • ${comp.rent.toLocaleString()}
                      </p>
                    </div>
                    <span className="matchPill">{comp.match}% match</span>
                  </div>

                  <div className="tags">
                    {comp.notes.map((note) => (
                      <span key={note}>{note}</span>
                    ))}
                  </div>

                  <button className="linkButton" onClick={() => toggleComp(comp.id)}>
                    {comp.included ? "Remove comparable" : "Restore comparable"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rightColumn">
          <div className="card chatCard">
            <h2>Ask AI</h2>
            <p className="muted">
              Ask questions or give natural-language feedback to update the recommendation.
            </p>

            <div className="messages">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={message.sender === "ai" ? "message ai" : "message user"}
                >
                  {message.text}
                </div>
              ))}
            </div>

            <div className="quickQuestions">
              {[
                "Why is Parkside weighted highly?",
                "Road noise seems worse here",
                "Exclude comps outside school zone",
              ].map((text) => (
                <button key={text} onClick={() => sendQuestion(text)}>
                  {text}
                </button>
              ))}
            </div>

            <div className="inputRow">
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask or give feedback..."
              />
              <button onClick={() => sendQuestion()}>Send</button>
            </div>
          </div>

          <div className="card">
            <h2>Feedback loop</h2>
            <p className="muted">
              Accepted changes are stored as training signals: removed comps,
              analyst reason, final rent, confidence, and lease outcome.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
