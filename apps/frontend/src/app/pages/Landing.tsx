import { useSession } from "@/auth";
import Footer from "@/components/Footer";
import { LinkButton } from "@/ui/Button";
import { GrCommand } from "react-icons/gr";
import { MdSecurity } from "react-icons/md";

// TODO: Replace with real stats and features from backend or config
const stats = [
  { value: "10k+", label: "Notes created" },
  { value: "2.4k", label: "Active writers" },
  { value: "99.9%", label: "Uptime" },
  { value: "< 50ms", label: "Sync speed" },
];

const features = [
  {
    icon: <GrCommand className="size-6" />,
    title: "Keyboard driven",
    desc: "Every action has a shortcut. Stay in flow without reaching for the mouse.",
  },
  {
    icon: <MdSecurity className="size-6" />,
    title: "End-to-end encrypted",
    desc: "Your notes are encrypted before leaving your device. Only you can read them.",
  },
];

export default function Landing() {
  return (
    <>
      <Hero />
      <Stats />
      <Feature />
      <JoinNow />

      <Footer />
    </>
  );
}

function Hero() {
  const { data } = useSession();
  const isAuthenticated = !!data?.user;
  return (
    <section className="pb-28">
      <div className="max-w-2xl">
        <p className="font-mono text-xs tracking-widest text-secondary uppercase mb-6">
          — Your second brain
        </p>
        <h1 className="font-serif text-6xl md:text-7xl font-bold leading-[1.05] tracking-tight mb-8">
          Notes that
          <br />
          <em className="not-italic text-muted">think</em> with you.
        </h1>
        <p className="text-lg text-stone-600 dark:text-stone-400 leading-relaxed mb-10 max-w-lg">
          Vi Notes is a minimal, fast note-taking app built for writers and thinkers who want focus
          over features.
        </p>
        <LinkButton to={isAuthenticated ? "/dashboard" : "/signup"} className="px-6 py-3">
          {isAuthenticated ? "Go to Dashboard →" : "Start writing free →"}
        </LinkButton>
      </div>

      {/* Shadow in the middle of the section */}
      <div className="absolute right-0 top-32 w-80 h-80 bg-secondary/5 rounded-full blur-3xl pointer-events-none" />
    </section>
  );
}

function Stats() {
  return (
    <section className="border-y bg-overlay/50 -mx-6">
      <div className="px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((s) => (
          <div key={s.label}>
            <p className="font-serif text-4xl font-bold mb-1">{s.value}</p>
            <p className="font-mono text-xs text-muted uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Feature() {
  return (
    <section className="py-28">
      <p className="font-mono tracking-widest text-muted uppercase mb-12">— Why Vi Notes</p>
      <div className="grid md:grid-cols-2 gap-px border-2 divide-y-2 divide-border rounded-2xl overflow-hidden">
        {features.map((f) => (
          <div key={f.title} className="p-8 hover:bg-primary/5 transition-colors">
            <span className="text-secondary block mb-4">{f.icon}</span>
            <h3 className="font-serif text-xl font-semibold mb-2">{f.title}</h3>
            <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function JoinNow() {
  const { data } = useSession();
  const isAuthenticated = !!data?.user;

  return (
    <section className="py-28 px-6 max-w-5xl mx-auto text-center border-t">
      <h2 className="font-serif text-5xl font-bold mb-6">Ready to start writing?</h2>
      <p className="text-muted mb-10 font-mono text-sm">
        Join thousands of writers. Free forever, no limits.
      </p>
      <LinkButton to={isAuthenticated ? "/dashboard" : "/signup"} className="px-6 py-4 text-lg">
        {isAuthenticated ? "Go to Dashboard →" : "Create your account →"}
      </LinkButton>
    </section>
  );
}
