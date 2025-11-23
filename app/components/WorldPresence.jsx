"use client";

import { useState } from "react";
import GlobalPresenceMap from "./GlobalPresenceMap";

const COUNTRY_CONTACTS = {
  Russia: {
    name: "Archbishop Natalia Mikhailov",
    title: "Northern Eurasia Field Director",
    phone: "+7 495 555 9123",
    email: "n.mikhailov@wca.global",
    description:
      "Coordinating winter relief convoys and seminary cohorts serving the Russian Federation and neighboring republics.",
  },
  "United States": {
    name: "Dr. Naomi Lewis",
    title: "North America Mobilization Lead",
    phone: "+1 (917) 555-1034",
    email: "naomi.lewis@wca.global",
    description:
      "Oversees partner churches and innovation labs in New York, Dallas, and Los Angeles, equipping city missionaries.",
  },
  Paraguay: {
    name: "Samuel Ortiz",
    title: "Southern Cone Family Care Director",
    phone: "+595 981 555 230",
    email: "samuel.ortiz@wca.global",
    description:
      "Builds counseling networks across Asunción and Ciudad del Este with bilingual marriage mentors and youth pastors.",
  },
  Germany: {
    name: "Annalena Kraus",
    title: "Central Europe Refugee Coordinator",
    phone: "+49 30 555 9812",
    email: "a.kraus@wca.global",
    description:
      "Translates discipleship curricula, organizes prayer retreats, and liaises between Berlin hubs and border shelters.",
  },
  Italy: {
    name: "Sr. Lucia Romano",
    title: "Mediterranean Mercy Lead",
    phone: "+39 06 555 7712",
    email: "lucia.romano@wca.global",
    description:
      "Hosts hospitality homes in Rome and Naples, resettling families arriving by sea and training local volunteers.",
  },
  Spain: {
    name: "Pr. Javier Benítez",
    title: "Iberia Church Planting Coach",
    phone: "+34 91 555 4010",
    email: "javier.benitez@wca.global",
    description:
      "Coaches new missional communities in Madrid, Barcelona, and Valencia with quarterly network gatherings.",
  },
};

export default function WorldPresence() {
  const [selectedCountry, setSelectedCountry] = useState("United States");
  const contact = COUNTRY_CONTACTS[selectedCountry];

  return (
    <section className="map-card">
      <h2>We Are Present Across Continents</h2>
      <p>
        Our leadership teams are actively serving in each highlighted nation, partnering
        with local churches to carry hope, education, and relief to their communities.
        Select a country to reach the field director directly.
      </p>
      <div className="map-wrapper">
        <GlobalPresenceMap
          selectedCountry={selectedCountry}
          onSelectCountry={setSelectedCountry}
        />
      </div>
      <div className="legend">
        <span>
          <span className="legend-color" style={{ background: "#1f6feb" }}></span>
          Active WCA leadership
        </span>
        <span>
          <span className="legend-color" style={{ background: "#f7f7f7" }}></span>
          Future mission fields
        </span>
      </div>
      {contact && (
        <div className="contact-card">
          <div className="contact-avatar" aria-hidden="true">
            <div className="contact-photo-frame">Photo</div>
          </div>
          <div className="contact-details">
            <div className="contact-header">
              <h3>{contact.name}</h3>
              <p>{contact.title}</p>
              <span className="contact-location">{selectedCountry}</span>
            </div>
            <div className="contact-meta">
              <div>
                <label>Direct line</label>
                <p>{contact.phone}</p>
              </div>
              <div>
                <label>Email</label>
                <p>{contact.email}</p>
              </div>
            </div>
            <p className="contact-description">{contact.description}</p>
          </div>
        </div>
      )}
    </section>
  );
}
