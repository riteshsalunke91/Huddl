package backend.controller;

import backend.dto.CalendarDtos.CalendarEventResponse;
import backend.service.CalendarService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/calendar")
public class CalendarController {

    private final CalendarService calendarService;

    public CalendarController(CalendarService calendarService) {
        this.calendarService = calendarService;
    }

    @GetMapping("/events")
    public ResponseEntity<List<CalendarEventResponse>> events(@RequestParam String month) {
        return ResponseEntity.ok(calendarService.getEvents(YearMonth.parse(month)));
    }
}
