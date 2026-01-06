package com.exam.service;

import com.exam.dto.ExamSubmissionDTO;
import com.exam.dto.ResultDTO;
import com.exam.entity.*;
import com.exam.repository.ExamRepository;
import com.exam.repository.ResultRepository;
import com.exam.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResultService {

        private final ResultRepository resultRepository;
        private final ExamRepository examRepository;
        private final UserRepository userRepository;

        public ResultDTO submitExam(ExamSubmissionDTO submission, String username) {
                Exam exam = examRepository.findById(submission.getExamId())
                                .orElseThrow(() -> new RuntimeException("Exam not found"));

                User user = userRepository.findByUsername(username)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                int score = 0;
                Map<Long, Long> answers = submission.getAnswers();

                for (Question question : exam.getQuestions()) {
                        Long selectedOptionId = answers.get(question.getId());
                        if (selectedOptionId != null) {
                                boolean isCorrect = question.getOptions().stream()
                                                .filter(o -> o.getId().equals(selectedOptionId))
                                                .findFirst()
                                                .map(Option::isCorrect)
                                                .orElse(false);
                                if (isCorrect) {
                                        score++;
                                }
                        }
                }

                Result result = Result.builder()
                                .user(user)
                                .exam(exam)
                                .score(score)
                                .submissionTime(LocalDateTime.now())
                                .build();

                Result savedResult = resultRepository.save(result);

                return ResultDTO.builder()
                                .id(savedResult.getId())
                                .username(user.getUsername())
                                .examTitle(exam.getTitle())
                                .score(savedResult.getScore())
                                .totalQuestions(exam.getQuestions().size())
                                .submissionTime(savedResult.getSubmissionTime())
                                .build();
        }

        public List<ResultDTO> getResultsByUser(String username) {
                User user = userRepository.findByUsername(username)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                return resultRepository.findByUser(user).stream()
                                .map(r -> ResultDTO.builder()
                                                .id(r.getId())
                                                .username(r.getUser().getUsername())
                                                .examTitle(r.getExam().getTitle())
                                                .score(r.getScore())
                                                .totalQuestions(r.getExam().getQuestions().size())
                                                .submissionTime(r.getSubmissionTime())
                                                .build())
                                .collect(Collectors.toList());
        }
}
