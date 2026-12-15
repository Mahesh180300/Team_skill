
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api";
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
    const [wizardStep, setWizardStep] = useState(1);
    const [selectedProject, setSelectedProject] = useState("");
    const [newProjectName, setNewProjectName] = useState("");
    const [jobDescription, setJobDescription] = useState("");
    const [skillOptions, setSkillOptions] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [employeeSearch, setEmployeeSearch] = useState("");
    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [formError, setFormError] = useState("");
    const { token } = useAuth();
    const [requiredSkills, setRequiredSkills] = useState([
  { skill: "", experience: "" },
]);

    useEffect(() => {
      if (!showWizard) return;

      api.getLookupValues("Skills")
        .then((values) => setSkillOptions(Array.isArray(values) ? values.map((value) => value.value || value.name || value) : []))
        .catch(() => setSkillOptions([]));

      api.getAdminEmployees(token)
        .then((data) => setEmployees(Array.isArray(data) ? data : []))
        .catch(() => setEmployees([]));
    }, [showWizard, token]);

    const projectName = selectedProject === "create-new" ? newProjectName.trim() : selectedProject;
    const validRequiredSkills = requiredSkills.filter((item) => item.skill);

    const getEmployeeSkillExperience = (employee, skillName) => {
      const skill = employee.skills?.find(
        (item) => item.name?.toLowerCase() === skillName.toLowerCase()
      );
      if (!skill) return 0;
      return Number(skill.yearsUsed || 0) + Number(skill.monthsUsed || 0) / 12;
    };

    const matchingEmployees = employees.filter((employee) => {
      if (!employeeSearch.trim()) return true;
      const name = `${employee.firstName || ""} ${employee.lastName || ""} ${employee.name || ""}`.toLowerCase();
      return name.includes(employeeSearch.trim().toLowerCase());
    });

    const toggleEmployee = (employeeId) => {
      setSelectedEmployees((current) =>
        current.includes(employeeId)
          ? current.filter((id) => id !== employeeId)
          : [...current, employeeId]
      );
    };

    const goToEmployeeSkills = () => {
      if (!projectName) {
        setFormError("Please select or enter a project name.");
        return;
      }
      if (!validRequiredSkills.length || validRequiredSkills.some((item) => item.experience === "")) {
        setFormError("Please add at least one skill and required experience.");
        return;
      }
      setFormError("");
      setWizardStep(2);
    };

    const closeWizard = () => {
      setShowWizard(false);
      setWizardStep(1);
      setFormError("");
      setSelectedEmployees([]);
    };
    if (showWizard) {
  return (
    <div className="page project-allocation-page">
      <div className="page-header">
        <div>
          <h1>New Project Allocation</h1>
          <p className="pa-subtitle">
            Add project details, match employee skills, and complete allocation.
          </p>
        </div>

        <button className="pa-secondary-btn" onClick={closeWizard}>
          <i className="fa-solid fa-xmark"></i>
          Cancel
        </button>
      </div>

      <div className="pa-wizard-card">
        <div className="pa-wizard-heading">
          <h2>{wizardStep === 1 ? "Project Details" : wizardStep === 2 ? "Employee Skills" : "Allocation Summary"}</h2>
          <span>Step {wizardStep} of 3</span>
        </div>

        <div className="pa-progress">
          <div className="pa-progress-active"></div>
          <div className={wizardStep >= 2 ? "pa-progress-active" : "pa-progress-inactive"}></div>
          <div className={wizardStep >= 3 ? "pa-progress-active" : "pa-progress-inactive"}></div>
        </div>

        {wizardStep === 1 && (
          <>
            <div className="pa-form-group">
              <label htmlFor="projectName">Project Name</label>
              <select
                id="projectName"
                className="pa-form-control"
                value={selectedProject}
                onChange={(e) => {
                  setSelectedProject(e.target.value);
                  setNewProjectName("");
                  setFormError("");
                }}
              >
                <option value="">Select Project</option>
                {existingProjects.map((project) => (
                  <option key={project} value={project}>{project}</option>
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
                  onChange={(e) => {
                    setNewProjectName(e.target.value);
                    setFormError("");
                  }}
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
                        setFormError("");
                      }}
                    >
                      <option value="">Select Skill</option>
                      {(skillOptions.length ? skillOptions : ["React JS", "JavaScript", "Python", "Java", "SQL"]).map((skill) => (
                        <option key={skill} value={skill}>{skill}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>Required Experience (Years)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      className="pa-form-control"
                      placeholder="Years"
                      value={item.experience}
                      onChange={(e) => {
                        const updatedSkills = [...requiredSkills];
                        updatedSkills[index].experience = e.target.value;
                        setRequiredSkills(updatedSkills);
                        setFormError("");
                      }}
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="pa-secondary-btn"
                onClick={() => setRequiredSkills([...requiredSkills, { skill: "", experience: "" }])}
              >
                <i className="fa-solid fa-plus"></i>
                Add Skill
              </button>
            </div>
          </>
        )}

        {wizardStep === 2 && (
          <div className="pa-employee-step">
            <div className="pa-required-skills">
              <span>Required for this project</span>
              <div>
                {validRequiredSkills.map((item) => (
                  <span className="pa-required-skill" key={`${item.skill}-${item.experience}`}>
                    {item.skill} · {item.experience}+ yrs
                  </span>
                ))}
              </div>
            </div>

            <div className="pa-form-group pa-employee-search">
              <label htmlFor="employeeSearch">Find Employee</label>
              <input
                id="employeeSearch"
                type="search"
                className="pa-form-control"
                placeholder="Search by employee name"
                value={employeeSearch}
                onChange={(e) => setEmployeeSearch(e.target.value)}
              />
            </div>

            <div className="pa-employee-list">
              {matchingEmployees.map((employee) => {
                const employeeId = employee.id || employee._id;
                const employeeName = `${employee.firstName || ""} ${employee.lastName || ""}`.trim() || employee.name || "Employee";
                const matchedSkills = validRequiredSkills.filter((required) =>
                  getEmployeeSkillExperience(employee, required.skill) >= Number(required.experience)
                );

                return (
                  <label className={`pa-employee-card ${selectedEmployees.includes(employeeId) ? "pa-employee-selected" : ""}`} key={employeeId}>
                    <input
                      type="checkbox"
                      checked={selectedEmployees.includes(employeeId)}
                      onChange={() => toggleEmployee(employeeId)}
                    />
                    <div className="pa-employee-avatar">{employeeName.charAt(0).toUpperCase()}</div>
                    <div className="pa-employee-info">
                      <strong>{employeeName}</strong>
                      <span>{employee.jobTitle || employee.department || "Employee"}</span>
                      <div className="pa-employee-skills">
                        {employee.skills?.length ? employee.skills.map((skill) => (
                          <span
                            className={`pa-employee-skill ${validRequiredSkills.some((required) => required.skill === skill.name) ? "pa-employee-skill-match" : ""}`}
                            key={skill.id || `${skill.name}-${skill.proficiency}`}
                          >
                            {skill.name} · {skill.yearsUsed || 0}y
                          </span>
                        )) : <span className="pa-no-skills">No skills added</span>}
                      </div>
                    </div>
                    <span className="pa-match-count">{matchedSkills.length}/{validRequiredSkills.length} matched</span>
                  </label>
                );
              })}
              {!matchingEmployees.length && (
                <div className="pa-wizard-placeholder">No employees found.</div>
              )}
            </div>
          </div>
        )}

        {wizardStep === 3 && (
          <div className="pa-allocation-summary">
            <div><span>Project</span><strong>{projectName}</strong></div>
            {jobDescription && <div><span>Job Description</span><p>{jobDescription}</p></div>}
            <div>
              <span>Required Skills</span>
              <div className="pa-summary-skills">
                {validRequiredSkills.map((item) => (
                  <span className="pa-required-skill" key={`${item.skill}-${item.experience}`}>
                    {item.skill} · {item.experience}+ yrs
                  </span>
                ))}
              </div>
            </div>
            <div>
              <span>Selected Employees ({selectedEmployees.length})</span>
              <div className="pa-summary-employees">
                {selectedEmployees.map((employeeId) => {
                  const employee = employees.find((item) => (item.id || item._id) === employeeId);
                  const name = employee ? (`${employee.firstName || ""} ${employee.lastName || ""}`.trim() || employee.name) : "Employee";
                  return <span className="pa-summary-employee" key={employeeId}>{name}</span>;
                })}
                {!selectedEmployees.length && <span className="pa-no-skills">No employees selected</span>}
              </div>
            </div>
          </div>
        )}

        {formError && <div className="pa-form-error">{formError}</div>}

        <div className="pa-wizard-footer">
          <button className="pa-secondary-btn" onClick={closeWizard}>Cancel</button>
          <div>
            {wizardStep > 1 && (
              <button type="button" className="pa-secondary-btn" onClick={() => setWizardStep((step) => step - 1)}>
                <i className="fa-solid fa-arrow-left"></i>
                Back
              </button>
            )}
            {wizardStep === 1 && (
              <button type="button" className="pa-primary-btn" onClick={goToEmployeeSkills}>
                Next
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            )}
            {wizardStep === 2 && (
              <button type="button" className="pa-primary-btn" onClick={() => setWizardStep(3)}>
                Review
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            )}
            {wizardStep === 3 && (
              <button type="button" className="pa-primary-btn" onClick={closeWizard}>
                <i className="fa-solid fa-check"></i>
                Complete Allocation
              </button>
            )}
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
