import { socialLinks, education } from "../../constants/data";
import SectionWrapper from "../ui/SectionWrapper";
import SectionTitle from "../ui/SectionTitle";
import IconLink from "../ui/IconLink";
import Badge from "../ui/Badge";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { scrollToSection } from "../../utils/scrollToSection";

const About = () => {
  const { ref: imgRef } = useScrollReveal({ threshold: 0.2 });
  const { ref: textRef } = useScrollReveal({ threshold: 0.15 });

  const stats = [
    { value: "~3", label: "Years Experience" },
    { value: "<100ms", label: "API Latency" },
    { value: "50%", label: "DB Load Reduced" },
    { value: "20%", label: "AWS Spend Reduced" },
  ];

  return (
    <SectionWrapper id="about" alternate>
      <SectionTitle title="About Me" accentWord="Me" />

      <div className="about-grid">
        {/* Left — Avatar + Stats */}
        <div ref={imgRef} className="reveal-left">
          {/* Avatar card with subtle glass glow */}
          <div
            className="glass-card"
            style={{
              width: "100%",
              maxWidth: "340px",
              aspectRatio: "1 / 1",
              borderRadius: "var(--radius-lg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "1.5rem",
              overflow: "hidden",
              position: "relative",
              background: "radial-gradient(circle at 50% 30%, rgba(99, 102, 241, 0.2), rgba(15, 23, 42, 0.8))",
            }}
          >
            {/* Ambient background blur */}
            <div
              style={{
                position: "absolute",
                width: "200px",
                height: "200px",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(56, 189, 248, 0.3) 0%, transparent 70%)",
                filter: "blur(40px)",
                pointerEvents: "none",
              }}
            />

            {/* Initials avatar */}
            <div
              className="font-heading"
              style={{
                fontSize: "4.5rem",
                fontWeight: 800,
                background: "linear-gradient(135deg, #ffffff 0%, #cbd5e1 50%, var(--accent-secondary) 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                position: "relative",
                zIndex: 1,
              }}
            >
              JAR
            </div>

            {/* Bottom role badge overlay */}
            <div
              style={{
                position: "absolute",
                bottom: "16px",
                left: "16px",
                right: "16px",
                background: "rgba(15, 23, 42, 0.85)",
                backdropFilter: "blur(12px)",
                border: "1px solid var(--border-card)",
                borderRadius: "var(--radius-md)",
                padding: "8px 12px",
                textAlign: "center",
                fontSize: "0.75rem",
                color: "var(--text-secondary)",
                fontWeight: 500,
                letterSpacing: "0.04em",
              }}
            >
              🚀 <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>Full-Stack · AWS · Open Source</span>
            </div>
          </div>

          {/* Stats grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.875rem",
              maxWidth: "340px",
            }}
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="glass-card"
                style={{ padding: "1.1rem 0.875rem", textAlign: "center" }}
              >
                <div
                  className="font-heading"
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: 800,
                    background: "linear-gradient(135deg, #ffffff 30%, var(--accent-secondary) 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {stat.value}
                </div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "4px", fontWeight: 500 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Text */}
        <div ref={textRef} className="reveal-right">
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "1.05rem",
              lineHeight: 1.8,
              marginBottom: "1.5rem",
            }}
          >
            As a{" "}
            <span style={{ color: "var(--accent-primary)", fontWeight: 500 }}>founding engineer</span>{" "}
            at <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>Vectorsoft</span>, I owned
            end-to-end architecture, Next.js/React apps, multi-tenant backend APIs, AWS cloud
            infrastructure, and healthcare integrations (Stedi, Availity, Auth0 Guardian, AWS S3/Cognito).
            I also migrated AWS HealthLake and DynamoDB to MongoDB while preserving a FHIR-aligned data model.
          </p>

          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "0.97rem",
              lineHeight: 1.8,
              marginBottom: "2rem",
            }}
          >
            I currently work with Outlier as an independent AI Trainer &amp; LLM Evaluator, and actively
            contribute to TypeScript &amp; full-stack open-source projects on GitHub (TypeScript AI
            agents platform). My engineering work cut database load by 50%, held API latency under
            100ms, and reduced freelance AWS costs by 20%.
          </p>


            {/* Focus pillars */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: "0.75rem",
              marginBottom: "1.75rem",
            }}
          >
            {[
              { title: "Full-Stack & Multi-Tenant", detail: "Next.js, React, Node.js, Bun" },
              { title: "AWS & Healthcare Data", detail: "S3, Cognito, ECS, HL7 FHIR, HIPAA" },
              { title: "Open Source & AI Eval", detail: "Merged PRs, TypeScript, LLMs", href: "#github" },
            ].map((pillar) => (
              <div
                key={pillar.title}
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "var(--radius-sm)",
                  background: "rgba(255, 255, 255, 0.025)",
                  border: "1px solid var(--border-card)",
                }}
              >
                <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "2px" }}>
                  {pillar.title}
                </div>
                <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                  {pillar.detail}
                </div>
                {pillar.href && (
                  <a
                    href={pillar.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("github");
                    }}
                    style={{
                      display: "inline-block",
                      marginTop: "6px",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      color: "#39d353",
                    }}
                  >
                    Daily GitHub activity ↓
                  </a>
                )}
              </div>
            ))}
          </div>

          {/* Education card */}
          {education.map((edu) => (
            <div
              key={edu.id}
              className="glass-card"
              style={{ padding: "1.25rem 1.5rem", marginBottom: "2rem" }}
            >
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.5rem" }}>
                Education
              </div>
              <div style={{ fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.3rem" }}>
                {edu.degree}
              </div>
              <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "0.3rem" }}>
                {edu.institution} · {edu.location}
              </div>
              <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginTop: "0.5rem" }}>
                <Badge label={`CGPA: ${edu.cgpa}`} variant="accent" size="sm" />
                <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{edu.period}</span>
              </div>
            </div>
          ))}

          {/* Social Links */}
          <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap" }}>
            {socialLinks.map((link) => (
              <IconLink
                key={link.id}
                icon={link.icon}
                url={link.url}
                label={link.label}
                size={20}
                showLabel
              />
            ))}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
};

export default About;
