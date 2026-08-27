import { PDFParse } from "pdf-parse";

const SKILL_DICTIONARY = [
  "JavaScript", "TypeScript", "Python", "C++", "Java", "C#", "Go", "Rust", "SQL",
  "HTML", "CSS", "React", "Next.js", "Vue", "Angular", "Node.js", "Express", "Django", "Flask", "Spring Boot",
  "MySQL", "PostgreSQL", "MongoDB", "Redis", "GraphQL", "REST API", "gRPC",
  "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Git", "GitHub", "CI/CD",
  "System Design", "Microservices", "Data Structures", "Algorithms", "DSA", "OOP", "DBMS",
  "Operating Systems", "Computer Networks", "Unit Testing", "Jest", "PyTest", "Kafka", "RabbitMQ"
];

const ACTION_VERBS = [
  "Architected", "Engineered", "Developed", "Implemented", "Spearheaded", "Optimized",
  "Scaled", "Designed", "Built", "Created", "Reduced", "Increased", "Automated",
  "Deployed", "Refactored", "Migrated", "Integrated", "Orchestrated", "Led"
];

const ROLE_KEYWORDS = {
  "SDE-1": ["DSA", "Data Structures", "Algorithms", "Java", "C++", "Python", "SQL", "Git", "OOP", "DBMS"],
  "Frontend Engineer": ["JavaScript", "TypeScript", "React", "Next.js", "HTML", "CSS", "Tailwind", "REST API", "Git", "Unit Testing"],
  "Backend Engineer": ["Node.js", "Express", "Python", "Java", "SQL", "PostgreSQL", "MongoDB", "Redis", "Docker", "System Design", "Microservices", "REST API"],
  "Full Stack Developer": ["JavaScript", "TypeScript", "React", "Node.js", "Express", "SQL", "MongoDB", "REST API", "Docker", "Git", "System Design"],
  "Data Engineer": ["Python", "SQL", "PostgreSQL", "Spark", "Kafka", "Docker", "AWS", "ETL", "Data Structures"],
  "DevOps Engineer": ["Linux", "Docker", "Kubernetes", "AWS", "CI/CD", "Jenkins", "Terraform", "Git", "Monitoring", "Cloud"],
  "Machine Learning Engineer": ["Python", "TensorFlow", "PyTorch", "Scikit-learn", "Machine Learning", "Deep Learning", "SQL", "Docker", "AWS", "Data Structures"],
  "Data Scientist": ["Python", "SQL", "Pandas", "NumPy", "Scikit-learn", "Machine Learning", "Statistics", "Data Visualization", "Jupyter"],
  "QA Engineer": ["Manual Testing", "Automation Testing", "Selenium", "Cypress", "Jest", "API Testing", "SQL", "Regression Testing", "Test Cases"],
  "Product Manager": ["Product Strategy", "Roadmap", "User Research", "Agile", "Scrum", "Analytics", "Stakeholder Management", "Product Requirements"],
  "Cybersecurity Analyst": ["Network Security", "SIEM", "Vulnerability Assessment", "Incident Response", "Penetration Testing", "Linux", "Python", "Firewalls"],
  "UI/UX Designer": ["Figma", "User Research", "Wireframing", "Prototyping", "User Experience", "Interaction Design", "Usability Testing", "Design Systems"]
};

export async function analyzeResume(req, res) {
  try {
    let resumeText = "";

    if (req.file) {
      const isPdf = req.file.mimetype === "application/pdf" || req.file.originalname?.toLowerCase().endsWith(".pdf");
      if (isPdf) {
        const parser = new PDFParse({ data: req.file.buffer });
        const parsedPdf = await parser.getText();
        resumeText = parsedPdf.text || "";
        await parser.destroy();
      } else {
        resumeText = req.file.buffer.toString("utf-8");
      }
    } else if (req.body.resumeText) {
      resumeText = req.body.resumeText;
    }

    if (!resumeText || resumeText.trim().length < 30) {
      return res.status(400).json({
        message: "Please upload a valid resume file (.txt, .pdf, .doc) or paste your resume text (at least 30 characters)."
      });
    }

    const targetRole = req.body.targetRole || "Full Stack Developer";
    const textLower = resumeText.toLowerCase();

    // 1. Technical Skills Detection
    const detectedSkills = SKILL_DICTIONARY.filter((skill) =>
      textLower.includes(skill.toLowerCase())
    );

    // 2. Metrics & Impact Check
    const metricMatches = resumeText.match(/(\d+%\b|\d+x\b|\$\d+|\d+\+|\b latency\b|\b throughput\b|\b optimized\b|\b reduced\b|\b increased\b)/gi) || [];
    const impactScore = Math.min(100, Math.max(30, metricMatches.length * 15 + 40));

    // 3. Action Verbs Check
    const foundVerbs = ACTION_VERBS.filter((verb) =>
      textLower.includes(verb.toLowerCase())
    );
    const actionScore = Math.min(100, Math.max(35, foundVerbs.length * 12 + 40));

    // 4. Section Structure Check
    const sections = {
      contactInfo: /(@|email|phone|github|linkedin)/i.test(resumeText),
      summary: /(summary|profile|about me|objective)/i.test(resumeText),
      skills: /(skills|technical skills|technologies|tools)/i.test(resumeText),
      experience: /(experience|employment|work history|internship)/i.test(resumeText),
      projects: /(projects|key projects|personal projects)/i.test(resumeText),
      education: /(education|university|degree|college|b\.tech|bachelor)/i.test(resumeText)
    };

    const sectionCount = Object.values(sections).filter(Boolean).length;
    const structureScore = Math.round((sectionCount / 6) * 100);

    // 5. Role Alignment & Missing Keywords
    const requiredSkills = ROLE_KEYWORDS[targetRole] || ROLE_KEYWORDS["Full Stack Developer"];
    const matchedRoleSkills = requiredSkills.filter((s) =>
      textLower.includes(s.toLowerCase())
    );
    const missingKeywords = requiredSkills.filter(
      (s) => !textLower.includes(s.toLowerCase())
    );
    const roleMatchScore = Math.round((matchedRoleSkills.length / requiredSkills.length) * 100);

    // 6. Skill Density Score
    const skillsScore = Math.min(100, Math.max(30, detectedSkills.length * 8 + 30));

    // Overall Weighted Score
    const overallScore = Math.round(
      impactScore * 0.25 +
      skillsScore * 0.25 +
      actionScore * 0.20 +
      structureScore * 0.15 +
      roleMatchScore * 0.15
    );

    // Strengths Generator
    const strengths = [];
    if (detectedSkills.length >= 6) {
      strengths.push(`Diverse technical stack with ${detectedSkills.length} recognized developer skills (${detectedSkills.slice(0, 5).join(", ")}).`);
    }
    if (metricMatches.length >= 2) {
      strengths.push("Good inclusion of quantifiable impact and numerical metrics in project/work descriptions.");
    }
    if (foundVerbs.length >= 3) {
      strengths.push("Effective use of strong action verbs at bullet points.");
    }
    if (sections.experience || sections.projects) {
      strengths.push("Clear emphasis on practical projects and hands-on implementation.");
    }

    if (strengths.length === 0) {
      strengths.push("Basic resume structure is present and readable.");
    }

    // Improvements Generator
    const improvements = [];
    if (metricMatches.length < 2) {
      improvements.push("Add quantifiable metrics to your bullet points (e.g. 'Improved performance by 35%', 'Served 10,000+ active users').");
    }
    if (missingKeywords.length > 0) {
      improvements.push(`Target role '${targetRole}' values keywords: ${missingKeywords.slice(0, 4).join(", ")}. Consider adding relevant projects for these.`);
    }
    if (foundVerbs.length < 3) {
      improvements.push("Start your bullet points with strong action verbs like 'Architected', 'Engineered', 'Optimized', or 'Automated'.");
    }
    if (!sections.summary) {
      improvements.push("Add a 2-line Professional Summary at the top highlighting your core tech stack and problem-solving focus.");
    }
    if (!sections.projects) {
      improvements.push("Add a dedicated 'Projects' section with GitHub and live demo links.");
    }

    res.json({
      overallScore,
      targetRole,
      breakdown: {
        impact: impactScore,
        skills: skillsScore,
        actionVerbs: actionScore,
        structure: structureScore,
        roleMatch: roleMatchScore
      },
      strengths,
      improvements,
      missingKeywords,
      detectedSkills,
      sections
    });
  } catch (error) {
    console.error("Resume analysis error:", error);
    res.status(500).json({ message: "Failed to analyze resume. Please try again." });
  }
}
