package com.kiranaai.supplier;

import com.kiranaai.common.error.ApiException;
import com.kiranaai.supplier.dto.SupplierDtos.CreateSupplierRequest;
import com.kiranaai.supplier.dto.SupplierDtos.RecordPaymentRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class SupplierService {

    private final SupplierRepository supplierRepository;
    private final SupplierLedgerEntryRepository ledgerRepository;

    public SupplierService(SupplierRepository supplierRepository,
                           SupplierLedgerEntryRepository ledgerRepository) {
        this.supplierRepository = supplierRepository;
        this.ledgerRepository = ledgerRepository;
    }

    @Transactional(readOnly = true)
    public List<Supplier> list(UUID businessId) {
        return supplierRepository.findByBusinessIdOrderByNameAsc(businessId);
    }

    @Transactional(readOnly = true)
    public Supplier get(UUID businessId, UUID supplierId) {
        return supplierRepository.findByIdAndBusinessId(supplierId, businessId)
                .orElseThrow(() -> ApiException.notFound("Supplier not found."));
    }

    @Transactional
    public Supplier create(UUID businessId, CreateSupplierRequest req) {
        Supplier supplier = new Supplier();
        supplier.setBusinessId(businessId);
        supplier.setName(req.name().trim());
        supplier.setPhone(StringUtils.hasText(req.phone()) ? req.phone().trim() : null);
        supplier.setBalance(BigDecimal.ZERO);
        return supplierRepository.save(supplier);
    }

    @Transactional(readOnly = true)
    public List<SupplierLedgerEntry> listLedger(UUID businessId, UUID supplierId) {
        get(businessId, supplierId);
        return ledgerRepository.findByBusinessIdAndSupplierIdOrderByCreatedAtDesc(businessId, supplierId);
    }

    @Transactional
    public SupplierLedgerEntry recordPayment(UUID businessId, UUID userId, UUID supplierId,
                                             RecordPaymentRequest req) {
        return applyLedger(businessId, userId, supplierId, SupplierLedgerType.PAYMENT, req.amount(), req.note());
    }

    /**
     * Appends a ledger entry and updates the supplier's payable balance atomically.
     * A PURCHASE increases what is owed; a PAYMENT reduces it. Shared with the
     * purchase flow.
     */
    @Transactional
    public SupplierLedgerEntry applyLedger(UUID businessId, UUID userId, UUID supplierId,
                                           SupplierLedgerType type, BigDecimal amount, String note) {
        Supplier supplier = get(businessId, supplierId);
        BigDecimal signed = type == SupplierLedgerType.PURCHASE ? amount : amount.negate();
        BigDecimal newBalance = supplier.getBalance().add(signed);
        supplier.setBalance(newBalance);

        SupplierLedgerEntry entry = new SupplierLedgerEntry();
        entry.setBusinessId(businessId);
        entry.setSupplierId(supplierId);
        entry.setType(type);
        entry.setAmount(amount);
        entry.setBalanceAfter(newBalance);
        entry.setNote(StringUtils.hasText(note) ? note.trim() : null);
        entry.setCreatedBy(userId);
        return ledgerRepository.save(entry);
    }
}
