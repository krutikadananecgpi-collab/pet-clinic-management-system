package com.petclinic.dto.response;

import java.time.LocalTime;

public record SlotResponse(LocalTime time, boolean available) {
}
