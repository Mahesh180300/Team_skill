
import React, { useState } from "react";
import "./ProjectAllocation.css";

const draftProjects = [
  {
    id: 1,
    name: "Talent Flow",
    skillCount: 3,
  },
  {
    id: 2,
    name: "Connect",
    skillCount: 4,
  },
];

const assignedProjects = [
  {
    id: 1,
    name: "Alpha",
    employeeCount: 4,
  },
  {
    id: 2,
    name: "WatchOps",
    employeeCount: 3,
  },
];
const existingProjects = [
  "TMS",
  "Talent Flow",
  "Alpha",
  "Connect",
  "Sustainplus",
  "WatchOps",
];

export default function ProjectAllocationPage() {
    const [showWizard, setShowWizard] = useState(false);
    const [selectedProject, setSelectedProject] = useState("");
    const [newProjectName, setNewProjectName] = useState("");
    const [jobDescription, setJobDescription] = useState("");
    const [requiredSkills, setRequiredSkills] = useState([
  { skill: "", experience: "" },
]);
    if (showWizard) {
  return (
    <div className="page project-allocation-page">
      <div className="page-header">
        <div>
          <h1>New Project Allocation</h1>
          <p className="pa-subtitle">
            Add project details and define required skills.
          </p>
        </div>

        <button
          className="pa-secondary-btn"
          onClick={() => setShowWizard(false)}
        >
          <i className="fa-solid fa-xmark"></i>
          Cancel
        </button>
      </div>

      <div className="pa-wizard-card">
        <div className="pa-wizard-heading">
          <h2>Project Details</h2>
          <span>Step 1 of 3</span>
        </div>

        <div className="pa-progress">
          <div className="pa-progress-active"></div>
          <div className="pa-progress-inactive"></div>
          <div className="pa-progress-inactive"></div>
        </div>

        
<div className="pa-form-group">
  <label htmlFor="projectName">Project Name</label>

  <select
    id="projectName"
    className="pa-form-control"
    value={selectedProject}
    onChange={(e) => {
      setSelectedProject(e.target.value);
      setNewProjectName("");
    }}
  >
    <option value="">Select Project</option>

    {existingProjects.map((project) => (
      <option key={project} value={project}>
        {project}
      </option>
    ))}

    <option value="create-new">+ Create New Project</option>
  </select>
</div>

{selectedProject === "create-new" && (
  <div className="pa-form-group">
    <label htmlFor="newProjectName">New Project Name</label>

    <input
      id="newProjectName"
      type="text"
      className="pa-form-control"
      placeholder="Enter new project name"
      value={newProjectName}
      onChange={(e) => setNewProjectName(e.target.value)}
    />
  </div>
)}
 
<div className="pa-form-group">
  <label htmlFor="jobDescription">Job Description</label>

  <textarea
    id="jobDescription"
    className="pa-form-control pa-textarea"
    placeholder="Describe the project and its work requirements..."
    rows={4}
    value={jobDescription}
    onChange={(e) => setJobDescription(e.target.value)}
  />
</div>
<div className="pa-form-group">
  <label>Required Skills</label>

  {requiredSkills.map((item, index) => (
    <div className="pa-skill-row" key={index}>
      <div>
        <label>Skill</label>
        <select
          className="pa-form-control"
          value={item.skill}
          onChange={(e) => {
            const updatedSkills = [...requiredSkills];
            updatedSkills[index].skill = e.target.value;
            setRequiredSkills(updatedSkills);
          }}
        >
          <option value="">Select Skill</option>
          <option value="React JS">React JS</option>
          <option value="JavaScript">JavaScript</option>
          <option value="Python">Python</option>
          <option value="Java">Java</option>
          <option value="SQL">SQL</option>
        </select>
             </div>

      <div>
        <label>Required Experience (Years)</label>
        <input
          type="number"
          min="0"
          className="pa-form-control"
          placeholder="Years"
          value={item.experience}
          onChange={(e) => {
            const updatedSkills = [...requiredSkills];
            updatedSkills[index].experience = e.target.value;
            setRequiredSkills(updatedSkills);
          }}
        />
      </div>
    </div>
  ))}

  <button
    type="button"
    className="pa-secondary-btn"
    onClick={() =>
      setRequiredSkills([
        ...requiredSkills,
        { skill: "", experience: "" },
      ])
    }
  >
    <i className="fa-solid fa-plus"></i>
    Add Skill
  </button>
</div>

<div className="pa-wizard-footer">
  <button
    className="pa-secondary-btn"
    onClick={() => setShowWizard(false)}
  >
    Cancel
  </button>

  <div>
    <button
      type="button"
      className="pa-secondary-btn"
    >
      Save as Draft
    </button>

    <button
      type="button"
      className="pa-primary-btn"
    >
      Next
      <i className="fa-solid fa-arrow-right"></i>
    </button>
  </div>
</div>
 </div>
  </div>

  );
}
  return (
    <div className="page project-allocation-page">

      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Project Allocation</h1>
          <p className="pa-subtitle">
            Manage project requirements and employee assignments.
          </p>
        </div>

       <button
          className="pa-primary-btn"
           onClick={() => setShowWizard(true)}
 >
          <i className="fa-solid fa-plus"></i>
          New Project Allocation
        </button>
      </div>

      {/* Draft Projects */}
      <section className="pa-section">
        <div className="pa-section-header">
          <div>
            <h2>Draft Projects</h2>
            <p>Continue working on incomplete project allocations.</p>
          </div>

          <span className="pa-count">
            {draftProjects.length} Drafts
          </span>
        </div>

        <div className="pa-project-list">
          {draftProjects.map((project) => (
            <div className="pa-project-card" key={project.id}>
              <div className="pa-project-info">
                <div className="pa-project-icon">
                  <i className="fa-solid fa-folder-open"></i>
                </div>

                <div>
                  <h3>{project.name}</h3>
                  <p>
                    {project.skillCount} Required Skills
                  </p>
                </div>
              </div>

              <div className="pa-project-actions">
                <span className="pa-status pa-draft-status">
                  Draft
                </span>

                <button className="pa-secondary-btn">
                  Continue Allocation
                  <i className="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Assigned Projects */}
      <section className="pa-section">
        <div className="pa-section-header">
          <div>
            <h2>Assigned Projects</h2>
            <p>View projects with completed employee allocations.</p>
          </div>

          <span className="pa-count">
            {assignedProjects.length} Projects
          </span>
        </div>

        <div className="pa-project-list">
          {assignedProjects.map((project) => (
            <div className="pa-project-card" key={project.id}>
              <div className="pa-project-info">
                <div className="pa-project-icon">
                  <i className="fa-solid fa-diagram-project"></i>
                </div>

                <div>
                  <h3>{project.name}</h3>
                  <p>
                    {project.employeeCount} Employees Assigned
                  </p>
                </div>
              </div>

              <div className="pa-project-actions">
                <span className="pa-status pa-assigned-status">
                  Assigned
                </span>

                <button className="pa-secondary-btn">
                  View Details
                  <i className="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
