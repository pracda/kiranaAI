package com.kiranaai.report;

import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.report.dto.ReportDtos.ReportSummaryResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {

    private final ReportService service;

    public ReportController(ReportService service) {
        this.service = service;
    }

    @GetMapping("/summary")
    public ReportSummaryResponse summary(@RequestParam(required = false) ReportPeriod period) {
        return service.summary(BusinessContext.requireBusinessId(), period);
    }
}
