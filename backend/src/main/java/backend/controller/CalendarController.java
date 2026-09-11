package backend.controller;

import backend.dto.CalendarDtos.CalendarEventResponse;
import backend.service.CalendarService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/calendar")
@CrossOrigin (origins ="/http://localhost:5173/")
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

