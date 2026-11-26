package com.kiranaai.report;

import com.kiranaai.customer.CustomerRepository;
import com.kiranaai.expense.ExpenseRepository;
import com.kiranaai.inventory.ProductRepository;
import com.kiranaai.report.dto.ReportDtos.ReportSummaryResponse;
import com.kiranaai.report.dto.ReportDtos.TrendPoint;
import com.kiranaai.sale.Sale;
import com.kiranaai.sale.SaleItem;
import com.kiranaai.sale.SaleItemRepository;
import com.kiranaai.sale.SaleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Backend-authoritative reporting. Figures are computed from stored records so
 * the client never calculates them; gross profit is explicitly an estimate.
 */
@Service
public class ReportService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Kathmandu");

    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final ExpenseRepository expenseRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;

    public ReportService(SaleRepository saleRepository, SaleItemRepository saleItemRepository,
                         ExpenseRepository expenseRepository, CustomerRepository customerRepository,
                         ProductRepository productRepository) {
        this.saleRepository = saleRepository;
        this.saleItemRepository = saleItemRepository;
        this.expenseRepository = expenseRepository;
        this.customerRepository = customerRepository;
        this.productRepository = productRepository;
    }

    private record Range(Instant fromInstant, Instant toInstant, LocalDate fromDate, LocalDate toDate) {
    }

    @Transactional(readOnly = true)
    public ReportSummaryResponse summary(UUID businessId, ReportPeriod period) {
        ReportPeriod resolved = period != null ? period : ReportPeriod.THIS_MONTH;
        Range range = resolve(resolved);

        List<Sale> sales = saleRepository.findByBusinessIdAndCreatedAtBetween(
                businessId, range.fromInstant(), range.toInstant());
        BigDecimal salesTotal = sum(sales.stream().map(Sale::getTotal));

        BigDecimal cogs = costOfGoods(businessId, sales);
        BigDecimal grossProfit = salesTotal.subtract(cogs);

        BigDecimal expenses = sum(expenseRepository
                .findByBusinessIdAndIncurredOnBetween(businessId, range.fromDate(), range.toDate())
                .stream().map(e -> e.getAmount()));

        BigDecimal creditOutstanding = sum(customerRepository
                .findByBusinessIdOrderByNameAsc(businessId).stream().map(c -> c.getOutstandingBalance()));

        return new ReportSummaryResponse(resolved, range.fromDate(), range.toDate(),
                salesTotal, sales.size(), expenses, grossProfit, true, creditOutstanding,
                salesTrend(businessId));
    }

    private BigDecimal costOfGoods(UUID businessId, List<Sale> sales) {
        if (sales.isEmpty()) {
            return BigDecimal.ZERO;
        }
        List<UUID> saleIds = sales.stream().map(Sale::getId).toList();
        List<SaleItem> items = saleItemRepository.findByBusinessIdAndSaleIdIn(businessId, saleIds);
        Map<UUID, BigDecimal> costByProduct = productRepository.findByBusinessIdOrderByNameAsc(businessId)
                .stream().collect(Collectors.toMap(p -> p.getId(), p -> p.getPurchasePrice()));
        return sum(items.stream().map(i ->
                i.getQuantity().multiply(costByProduct.getOrDefault(i.getProductId(), BigDecimal.ZERO))));
    }

    /** Daily sales totals for the last 7 days (oldest first). */
    private List<TrendPoint> salesTrend(UUID businessId) {
        LocalDate today = LocalDate.now(ZONE);
        LocalDate start = today.minusDays(6);
        Instant from = start.atStartOfDay(ZONE).toInstant();
        Instant to = today.plusDays(1).atStartOfDay(ZONE).toInstant();

        Map<LocalDate, BigDecimal> byDay = saleRepository
                .findByBusinessIdAndCreatedAtBetween(businessId, from, to).stream()
                .collect(Collectors.groupingBy(
                        s -> s.getCreatedAt().atZone(ZONE).toLocalDate(),
                        Collectors.reducing(BigDecimal.ZERO, Sale::getTotal, BigDecimal::add)));

        return start.datesUntil(today.plusDays(1))
                .map(d -> new TrendPoint(
                        d.getDayOfWeek().getDisplayName(TextStyle.NARROW, Locale.ENGLISH),
                        byDay.getOrDefault(d, BigDecimal.ZERO)))
                .toList();
    }

    private Range resolve(ReportPeriod period) {
        LocalDate today = LocalDate.now(ZONE);
        LocalDate fromDate = switch (period) {
            case TODAY -> today;
            case THIS_WEEK -> today.with(java.time.DayOfWeek.MONDAY);
            case THIS_MONTH -> today.withDayOfMonth(1);
            case LAST_MONTH -> today.minusMonths(1).withDayOfMonth(1);
            case THIS_YEAR -> today.withDayOfYear(1);
        };
        LocalDate toDate = period == ReportPeriod.LAST_MONTH ? today.withDayOfMonth(1).minusDays(1) : today;
        Instant fromInstant = fromDate.atStartOfDay(ZONE).toInstant();
        Instant toInstant = toDate.plusDays(1).atStartOfDay(ZONE).toInstant();
        return new Range(fromInstant, toInstant, fromDate, toDate);
    }

    private BigDecimal sum(java.util.stream.Stream<BigDecimal> values) {
        return values.filter(v -> v != null).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
