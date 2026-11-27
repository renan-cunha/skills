MA.course = {
  id: "git-basics",
  lang: "en",
  title: "Git basics",
  eyebrow: "Version control · Course",
  units: [
    { id: "snapshots", title: "Saving your work", about: "What a commit is, and how changes get into one." },
    { id: "branches", title: "Branches", about: "Lines of work that run side by side, and how they come back together." }
  ],
  modules: [
    { id: "commits", unit: "snapshots", title: "Commits" },
    { id: "branching", unit: "branches", title: "Branches and merging" }
  ],
  topics: [
    { id: "what-a-commit-is", module: "commits", title: "What a commit is", xp: 12 },
    { id: "staging-area", module: "commits", title: "The staging area", xp: 12,
      prereqs: ["what-a-commit-is"], encompasses: { "what-a-commit-is": 0.5 } },
    { id: "what-a-branch-is", module: "branching", title: "What a branch is", xp: 12,
      prereqs: ["staging-area"], encompasses: { "staging-area": 0.5, "what-a-commit-is": 0.5 } },
    { id: "merging", module: "branching", title: "Merging", xp: 12,
      prereqs: ["what-a-branch-is"], encompasses: { "what-a-branch-is": 1, "staging-area": 0.5, "what-a-commit-is": 0.5 } }
  ]
};
