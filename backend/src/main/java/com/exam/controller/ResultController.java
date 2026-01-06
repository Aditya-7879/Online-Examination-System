package com.exam.controller;

import com.exam.dto.ExamSubmissionDTO;
import com.exam.dto.ResultDTO;
import com.exam.service.ResultService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/results")
@RequiredArgsConstructor
public class ResultController {

    private final ResultService resultService;

    @PostMapping("/submit")
    public ResponseEntity<ResultDTO> submitExam(@RequestBody ExamSubmissionDTO submission,
            @AuthenticationPrincipal UserDetails userDetails) {
        // Ideally enforce that submission.userId matches userDetails
        return ResponseEntity.ok(resultService.submitExam(submission, userDetails.getUsername()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ResultDTO>> getMyResults(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(resultService.getResultsByUser(userDetails.getUsername()));
    }
}
