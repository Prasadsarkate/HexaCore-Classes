package com.hexacore.backend.dto;

import com.hexacore.backend.entity.MockTest;
import com.hexacore.backend.entity.MockTestQuestion;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MockTestDetailsDto {
    private MockTest test;
    private List<MockTestQuestion> questions;
}
