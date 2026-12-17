import { skillCategories } from "../../constants/data";
import SectionWrapper from "../ui/SectionWrapper";
import SectionTitle from "../ui/SectionTitle";
import Badge from "../ui/Badge";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { MdCode, MdLayers, MdStorage, MdCloud, MdSecurity, MdWeb } from "react-icons/md";

const categoryIcons = {
  code: MdCode,
  layout: MdWeb,
  layers: MdLayers,
  database: MdStorage,
  cloud: MdCloud,
  shield: MdSecurity,
};

const SkillCategoryCard = ({ category, index, isFeatured = false }) => {
  const { ref } = useScrollReveal({ threshold: 0.1 });
  const IconComp = categoryIcons[category.icon] || MdCode;

  return (
    <div
      ref={ref}
      className={`glass-card reveal${isFeatured ? " skills-featured-card" : ""}`}
      style={{
        padding: "1.5rem",
        transitionDelay: `${index * 0.08}s`,
      }}
    >
      {/* Category header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "1.25rem",
        }}
      >
        <div
          style={{
            width: "38px",
            height: "38px",
            borderRadius: "var(--radius-sm)",
            background: "rgba(108, 99, 255, 0.12)",
            border: "1px solid rgba(108, 99, 255, 0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <IconComp size={18} color="var(--accent-primary)" />
        </div>
        <h3
          className="font-heading"
          style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)" }}
        >
          {category.label}
        </h3>
      </div>

      {/* Skill pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {category.skills.map((skill) => (
          <Badge
            key={skill}
            label={skill}
            variant="default"
            size="md"
          />
        ))}
      </div>
    </div>
  );
};

const Skills = () => {
  return (
    <SectionWrapper id="skills">
      <SectionTitle
        title="Skills & Technologies"
        accentWord="Technologies"
        subtitle="My technical toolkit across production systems, full-stack development, and AI code evaluation."
      />

      <div className="skills-grid">
        {skillCategories.map((category, i) => (
          <SkillCategoryCard
            key={category.id}
            category={category}
            index={i}
            isFeatured={skillCategories.length % 3 === 1 && i === 0}
          />
        ))}
      </div>
    </SectionWrapper>
  );
};

export default Skills;
