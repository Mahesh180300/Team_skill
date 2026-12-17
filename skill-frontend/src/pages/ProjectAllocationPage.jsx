
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api";
import ConfirmDialog from "../components/common/ConfirmDialog";
import DialogBox from "../components/common/DialogBox";
import "./ProjectAllocation.css";

const DRAFT_STORAGE_KEY = "team-skill-project-allocation-drafts";
const PROJECTS_PER_PAGE = 5;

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
    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [savedDrafts, setSavedDrafts] = useState([]);
    const [currentDraftId, setCurrentDraftId] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [showValidationDialog, setShowValidationDialog] = useState(false);
    const [validationTitle, setValidationTitle] = useState("Project details required");
    const [validationMessage, setValidationMessage] = useState("");
    const [showCompletionDialog, setShowCompletionDialog] = useState(false);
    const [toast, setToast] = useState("");
    const [toastType, setToastType] = useState("success");
    const { token } = useAuth();
    const [requiredSkills, setRequiredSkills] = useState([
  { skill: "", experience: "" },
]);

    const showToast = (message, type = "success") => {
      setToast(message);
      setToastType(type);
      window.setTimeout(() => setToast(""), 2500);
    };

    useEffect(() => {
      if (!showWizard) return;

      api.getLookupValues("Skills")
        .then((values) => setSkillOptions(Array.isArray(values) ? values.map((value) => value.value || value.name || value) : []))
        .catch(() => setSkillOptions([]));

      api.getAdminEmployees(token)
        .then((data) => setEmployees(Array.isArray(data) ? data : []))
        .catch(() => setEmployees([]));
    }, [showWizard, token]);

    useEffect(() => {
      try {
        const storedDrafts = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (!storedDrafts) return;
        const parsedDrafts = JSON.parse(storedDrafts);
        if (!Array.isArray(parsedDrafts)) {
          throw new Error("Stored project allocation drafts are not a list.");
        }
        setSavedDrafts(parsedDrafts);
      } catch (error) {
        console.error("Unable to load project allocation drafts.", error);
        showToast("Saved project drafts could not be loaded.", "error");
      }
    }, []);

    const projectName = selectedProject === "create-new" ? newProjectName.trim() : selectedProject;
    const validRequiredSkills = requiredSkills.filter((item) => item.skill);

    const getEmployeeSkillExperience = (employee, skillName) => {
      const skill = employee.skills?.find(
        (item) => item.name?.toLowerCase() === skillName.toLowerCase()
      );
      if (!skill) return -1;
      return Number(skill.yearsUsed || 0) + Number(skill.monthsUsed || 0) / 12;
    };

    const matchingEmployees = validRequiredSkills.length
      ? employees.filter((employee) =>
        validRequiredSkills.every((required) =>
          getEmployeeSkillExperience(employee, required.skill) >= Number(required.experience)
        )
      )
      : [];
    const matchedEmployeeCount = matchingEmployees.length;

    const toggleEmployee = (employeeId) => {
      setSelectedEmployees((current) =>
        current.includes(employeeId)
          ? current.filter((id) => id !== employeeId)
          : [...current, employeeId]
      );
    };

    const goToEmployeeSkills = () => {
      if (!projectName) {
        setValidationTitle("Project details required");
        setValidationMessage("Please select or enter a project name before continuing.");
        setShowValidationDialog(true);
        return;
      }
      if (!validRequiredSkills.length || validRequiredSkills.some((item) => item.experience === "")) {
        setValidationTitle("Project details required");
        setValidationMessage("Please add at least one skill and its required experience before continuing.");
        setShowValidationDialog(true);
        return;
      }
      setWizardStep(2);
    };

    const goToAllocationSummary = () => {
      if (!selectedEmployees.length) {
        setValidationTitle("Employee selection required");
        setValidationMessage("Please select at least one matching employee before continuing.");
        setShowValidationDialog(true);
        return;
      }
      setWizardStep(3);
    };

    const resetWizard = () => {
      setShowWizard(false);
      setWizardStep(1);
      setSelectedProject("");
      setNewProjectName("");
      setJobDescription("");
      setRequiredSkills([{ skill: "", experience: "" }]);
      setSelectedEmployees([]);
      setCurrentDraftId(null);
      setShowCompletionDialog(false);
    };

    const cancelWizard = () => {
      if (window.confirm("Are you sure you want to delete this project allocation and discard its details?")) {
        resetWizard();
      }
    };

    const saveDraft = () => {
      const id = currentDraftId || `project-draft-${Date.now()}`;
      const draft = {
        id,
        name: projectName || "Untitled Project",
        selectedProject,
        newProjectName,
        jobDescription,
        requiredSkills,
        selectedEmployees,
        wizardStep,
        updatedAt: new Date().toISOString(),
      };
      const updatedDrafts = currentDraftId
        ? savedDrafts.map((item) => item.id === currentDraftId ? draft : item)
        : [draft, ...savedDrafts];

      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(updatedDrafts));
        setSavedDrafts(updatedDrafts);
        showToast("Project allocation saved as a draft.");
        resetWizard();
      } catch (error) {
        console.error("Unable to save project allocation draft.", error);
        showToast("Project draft could not be saved in this browser.", "error");
      }
    };

    const continueDraft = (draft) => {
      setCurrentDraftId(draft.id);
      setSelectedProject(draft.selectedProject || "");
      setNewProjectName(draft.newProjectName || "");
      setJobDescription(draft.jobDescription || "");
      setRequiredSkills(Array.isArray(draft.requiredSkills) && draft.requiredSkills.length
        ? draft.requiredSkills
        : [{ skill: "", experience: "" }]);
      setSelectedEmployees(Array.isArray(draft.selectedEmployees) ? draft.selectedEmployees : []);
      setWizardStep(draft.wizardStep || 1);
      setShowWizard(true);
    };

    const continueProject = (project) => {
      if (project.isSavedDraft) {
        continueDraft(project);
        return;
      }

      setCurrentDraftId(null);
      setSelectedProject(project.name);
      setNewProjectName("");
      setJobDescription("");
      setRequiredSkills([{ skill: "", experience: "" }]);
      setSelectedEmployees([]);
      setWizardStep(1);
      setShowWizard(true);
    };

    const projectRows = [
      ...savedDrafts.map((draft) => ({ ...draft, status: "Draft", isSavedDraft: true })),
      ...draftProjects.map((project) => ({ ...project, status: "Draft", isSavedDraft: false })),
      ...assignedProjects.map((project) => ({ ...project, status: "Assigned" })),
    ];
    const totalProjectPages = Math.ceil(projectRows.length / PROJECTS_PER_PAGE);
    const paginatedProjects = projectRows.slice(
      (currentPage - 1) * PROJECTS_PER_PAGE,
      currentPage * PROJECTS_PER_PAGE
    );

    if (showWizard) {
  return (
    <div className="page project-allocation-page">
      {toast && <div className={`toast ${toastType}`}>{toast}</div>}
      <div className="page-header">
        <div>
          <h1>New Project Allocation</h1>
          <p className="pa-subtitle">
            Add project details, match employee skills, and complete allocation.
          </p>
        </div>

        {/* <button className="pa-secondary-btn" onClick={closeWizard}>
          <i className="fa-solid fa-xmark"></i>
          Cancel
        </button> */}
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
                  <div className="pa-skill-fields">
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
                        }}
                      />
                    </div>
                  </div>
                  {requiredSkills.length > 1 && (
                    <button
                      type="button"
                      className="pa-delete-skill-btn"
                      aria-label={`Remove ${item.skill || "skill"} requirement`}
                      title="Remove skill"
                      onClick={() => {
                        setRequiredSkills(requiredSkills.filter((_, skillIndex) => skillIndex !== index));
                      }}
                    >
                      <i className="fa-solid fa-trash" aria-hidden="true"></i>
                    </button>
                  )}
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
            <div className="pa-employee-step-header">
              <div className="pa-required-skills">
                <span>Required Skill And Experience</span>
                <div>
                  {validRequiredSkills.map((item) => (
                    <span className="pa-required-skill" key={`${item.skill}-${item.experience}`}>
                      {item.skill} · {item.experience}+ yrs
                    </span>
                  ))}
                </div>
              </div>
              <div className="pa-matched-employees">
                <span>Matched Employees</span>
                <strong>{matchedEmployeeCount} / {employees.length}</strong>
              </div>
            </div>

            <div className="pa-employee-list">
              {matchingEmployees.map((employee) => {
                const employeeId = employee.id || employee._id;
                const employeeName = `${employee.firstName || ""} ${employee.lastName || ""}`.trim() || employee.name || "Employee";

                return (
                  <label
                    className={`pa-employee-card ${selectedEmployees.includes(employeeId) ? "pa-employee-selected" : ""}`}
                    key={employeeId}
                  >
                    <input
                      type="checkbox"
                      checked={selectedEmployees.includes(employeeId)}
                      onChange={() => toggleEmployee(employeeId)}
                      aria-label={`Select ${employeeName}`}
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
                    <span className={`pa-billable-status ${employee.billable === "yes" ? "pa-billable-yes" : "pa-billable-no"}`}>
                      {employee.billable === "yes" ? "Billable" : "Non-billable"}
                    </span>
                  </label>
                );
              })}
              {!matchingEmployees.length && (
                <div className="pa-wizard-placeholder">
                  {employees.length ? "No employees match the required skills and experience." : "No employees available."}
                </div>
              )}
            </div>
          </div>
        )}

        {wizardStep === 3 && (
          <div className="pa-allocation-summary">
            <div><span>Project</span><strong>{projectName}</strong></div>
            {jobDescription && <div><span>Job Description</span><p>{jobDescription}</p></div>}
            <div>
              <span>Required Skills and Experience</span>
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
                  return (
                    <span className="pa-summary-employee" key={employeeId}>
                      {name} · {employee?.billable === "yes" ? "Billable" : "Non-billable"}
                    </span>
                  );
                })}
                {!selectedEmployees.length && <span className="pa-no-skills">No employees selected</span>}
              </div>
            </div>
          </div>
        )}

        <div className="pa-wizard-footer">
          <button type="button" className="pa-secondary-btn" onClick={cancelWizard}>Cancel</button>
          <div>
            {/* <button type="button" className="pa-secondary-btn" onClick={saveDraft}>
              <i className="fa-solid fa-floppy-disk"></i>
              Save as Draft
            </button> */}
           {wizardStep >= 1 && wizardStep <= 3 && (
       <button type="button" className="pa-secondary-btn" onClick={saveDraft}>
              <i className="fa-solid fa-floppy-disk"></i>
              Save as Draft
            </button>
    )}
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
              <button type="button" className="pa-primary-btn" onClick={goToAllocationSummary}>
                Review
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            )}
            {wizardStep === 3 && (
              <button type="button" className="pa-primary-btn" onClick={() => setShowCompletionDialog(true)}>
                <i className="fa-solid fa-check"></i>
                Complete Allocation
              </button>
            )}
          </div>
        </div>
      </div>

      <DialogBox
        isOpen={showValidationDialog}
        onClose={() => setShowValidationDialog(false)}
        title={validationTitle}
        width={420}
        footer={
          <button type="button" className="pa-primary-btn" onClick={() => setShowValidationDialog(false)}>
            OK
          </button>
        }
      >
        <p className="pa-dialog-message">{validationMessage}</p>
      </DialogBox>

      {showCompletionDialog && (
        <ConfirmDialog
          icon={<i className="fa-solid fa-circle-check"></i>}
          title="Confirm project allocation"
          message="Are you sure all project, skill, employee, and billing information is correct?"
          confirmText="Complete Allocation"
          cancelText="Review"
          danger={false}
          onCancel={() => setShowCompletionDialog(false)}
          onConfirm={() => {
            setShowCompletionDialog(false);
            resetWizard();
          }}
        />
      )}
    </div>
  );
}
  return (
    <div className="page project-allocation-page">
      {toast && <div className={`toast ${toastType}`}>{toast}</div>}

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

      <section className="pa-section">
        {/* <div className="pa-section-header">
          <div>
            <h2>Project Allocations</h2>
            <p>Continue a draft or review an existing allocation.</p>
          </div>

          <span className="pa-count">
            {projectRows.length} Projects
          </span>
        </div> */}

        <div className="pa-project-list">
          {paginatedProjects.map((project) => (
            <div className="pa-project-card" key={`${project.status}-${project.id}`}>
              <div className="pa-project-info">
                <div className="pa-project-icon">
                  <i className={`fa-solid ${project.status === "Draft" ? "fa-folder-open" : "fa-diagram-project"}`}></i>
                </div>

                <div>
                  <h3>{project.name}</h3>
                  <p>
                    {project.status === "Draft"
                      ? `${project.requiredSkills?.filter((item) => item.skill).length || project.skillCount || 0} Required Skills`
                      : `${project.employeeCount} Employees Assigned`}
                  </p>
                </div>
              </div>

              <div className="pa-project-actions">
                <span className={`pa-status ${project.status === "Draft" ? "pa-draft-status" : "pa-assigned-status"}`}>
                  {project.status}
                </span>
                {project.status === "Draft" ? (
                  <button type="button" className="pa-secondary-btn" onClick={() => continueProject(project)}>
                    Continue Allocation
                    <i className="fa-solid fa-arrow-right"></i>
                  </button>
                ) : (
                  <button type="button" className="pa-secondary-btn">
                    View Details
                    <i className="fa-solid fa-arrow-right"></i>
                  </button>
                )}
              </div>
            </div>
          ))}
          {!projectRows.length && (
            <div className="pa-wizard-placeholder">No project allocations yet.</div>
          )}
        </div>
        {projectRows.length > PROJECTS_PER_PAGE && (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 16 }}>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setCurrentPage((page) => page - 1)}
              disabled={currentPage === 1}
            >
              ← Prev
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setCurrentPage((page) => page + 1)}
              disabled={currentPage === totalProjectPages}
            >
              Next →
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
