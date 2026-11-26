package com.kiranaai.report.dto;

import com.kiranaai.report.ReportPeriod;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class ReportDtos {

    private ReportDtos() {
    }

    public record TrendPoint(String label, BigDecimal value) {
    }

    /** Backend-calculated figures for a period. Gross profit is an estimate. */
    public record ReportSummaryResponse(
            ReportPeriod period,
            LocalDate fromDate,
            LocalDate toDate,
            BigDecimal sales,
            int salesCount,
            BigDecimal expenses,
            BigDecimal grossProfit,
            boolean grossProfitEstimated,
            BigDecimal creditOutstanding,
            List<TrendPoint> salesTrend
    ) {
    }
}
