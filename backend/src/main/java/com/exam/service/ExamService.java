package com.exam.service;

import com.exam.dto.ExamDTO;
import com.exam.dto.OptionDTO;
import com.exam.dto.QuestionDTO;
import com.exam.entity.Exam;
import com.exam.entity.Option;
import com.exam.entity.Question;
import com.exam.repository.ExamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExamService {

    private final ExamRepository examRepository;

    @Transactional
    public ExamDTO createExam(ExamDTO examDTO) {
        Exam exam = new Exam();
        exam.setTitle(examDTO.getTitle());
        exam.setDescription(examDTO.getDescription());
        exam.setDurationMinutes(examDTO.getDurationMinutes());
        exam.setActive(examDTO.isActive());

        if (examDTO.getQuestions() != null) {
            List<Question> questions = examDTO.getQuestions().stream().map(qDto -> {
                Question question = new Question();
                question.setContent(qDto.getContent());
                question.setExam(exam);

                if (qDto.getOptions() != null) {
                    List<Option> options = qDto.getOptions().stream().map(oDto -> {
                        Option option = new Option();
                        option.setContent(oDto.getContent());
                        option.setCorrect(oDto.isCorrect());
                        option.setQuestion(question);
                        return option;
                    }).collect(Collectors.toList());
                    question.setOptions(options);
                }
                return question;
            }).collect(Collectors.toList());
            exam.setQuestions(questions);
        }

        Exam savedExam = examRepository.save(exam);
        return mapToDTO(savedExam);
    }

    public List<ExamDTO> getAllExams() {
        return examRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public ExamDTO getExamById(Long id) {
        return examRepository.findById(id)
                .map(this::mapToDTO)
                .orElseThrow(() -> new RuntimeException("Exam not found"));
    }

    public void deleteExam(Long id) {
        examRepository.deleteById(id);
    }

    private ExamDTO mapToDTO(Exam exam) {
        return ExamDTO.builder()
                .id(exam.getId())
                .title(exam.getTitle())
                .description(exam.getDescription())
                .durationMinutes(exam.getDurationMinutes())
                .active(exam.isActive())
                .questions(exam.getQuestions().stream().map(q -> QuestionDTO.builder()
                        .id(q.getId())
                        .content(q.getContent())
                        .options(q.getOptions().stream().map(o -> OptionDTO.builder()
                                .id(o.getId())
                                .content(o.getContent())
                                .isCorrect(o.isCorrect())
                                .build()).collect(Collectors.toList()))
                        .build()).collect(Collectors.toList()))
                .build();
    }
}
