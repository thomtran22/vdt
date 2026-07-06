package org.approval.presentation.controller;

import lombok.RequiredArgsConstructor;
import org.approval.application.workflow.GetWorkflowsUseCase;
import org.approval.application.workflow.GetWorkflowStepsUseCase;
import org.approval.application.workflow.CreateWorkflowUseCase;
import org.approval.application.workflow.DeleteWorkflowUseCase;
import org.approval.application.workflow.CreateWorkflowStepUseCase;
import org.approval.application.workflow.DeleteWorkflowStepUseCase;
import org.approval.domain.model.Workflow;
import org.approval.domain.model.WorkflowStep;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/workflows")
@RequiredArgsConstructor
public class WorkflowController {

    private final GetWorkflowsUseCase getWorkflowsUseCase;
    private final GetWorkflowStepsUseCase getWorkflowStepsUseCase;
    private final CreateWorkflowUseCase createWorkflowUseCase;
    private final DeleteWorkflowUseCase deleteWorkflowUseCase;
    private final CreateWorkflowStepUseCase createWorkflowStepUseCase;
    private final DeleteWorkflowStepUseCase deleteWorkflowStepUseCase;

    @GetMapping
    public ResponseEntity<List<Workflow>> getWorkflows(@RequestParam("requestTypeId") Long requestTypeId) {
        List<Workflow> list = getWorkflowsUseCase.execute(requestTypeId);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}/steps")
    public ResponseEntity<List<WorkflowStep>> getWorkflowSteps(@PathVariable Long id) {
        List<WorkflowStep> steps = getWorkflowStepsUseCase.execute(id);
        steps.sort(Comparator.comparingInt(WorkflowStep::getStepOrder));
        return ResponseEntity.ok(steps);
    }

    @PostMapping
    public ResponseEntity<Workflow> createWorkflow(@RequestBody Workflow workflow) {
        Workflow saved = createWorkflowUseCase.execute(workflow.getName(), workflow.getDescription(), workflow.getRequestTypeId());
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWorkflow(@PathVariable Long id) {
        deleteWorkflowUseCase.execute(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/steps")
    public ResponseEntity<WorkflowStep> addWorkflowStep(@PathVariable Long id, @RequestBody WorkflowStep step) {
        WorkflowStep saved = createWorkflowStepUseCase.execute(
                id, 
                step.getStepName(), 
                step.getStepOrder(), 
                step.getApproverRole().name(), 
                step.getEvaluationRule()
        );
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/steps/{stepId}")
    public ResponseEntity<Void> deleteWorkflowStep(@PathVariable Long stepId) {
        deleteWorkflowStepUseCase.execute(stepId);
        return ResponseEntity.ok().build();
    }
}
