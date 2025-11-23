import WorldPresence from "./components/WorldPresence";
import MemberNetwork from "./components/MemberNetwork";

export default function Home() {
  return (
    <main>
      <section className="hero">
        <p className="eyebrow">World Christian Association · WCA</p>
        <h1>Faithful Presence. Connected Hearts.</h1>
        <p>
          The World Christian Association (WCA) is a private network of pastors, missionaries,
          and marketplace leaders collaborating on prayer, compassion, and innovation. Every
          member receives a secure access code to enter the WCA Network and partner with peers.
        </p>
        <p>
          Together we respond quickly to needs, publish shared resources, and celebrate the
          stories of Christ at work in every region.
        </p>
      </section>

      <WorldPresence />

      <MemberNetwork />
    </main>
  );
}
