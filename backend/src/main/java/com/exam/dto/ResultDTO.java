package com.exam.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ResultDTO {
    private Long id;
    private String username;
    private String examTitle;
    private Integer score;
    private Integer totalQuestions;
    private LocalDateTime submissionTime;
}
