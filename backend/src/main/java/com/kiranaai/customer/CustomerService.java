package com.kiranaai.customer;

import com.kiranaai.common.error.ApiException;
import com.kiranaai.customer.dto.CustomerDtos.CreateCustomerRequest;
import com.kiranaai.customer.dto.CustomerDtos.RecordLedgerRequest;
import com.kiranaai.customer.dto.CustomerDtos.UpdateCustomerRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final CustomerLedgerEntryRepository ledgerRepository;

    public CustomerService(CustomerRepository customerRepository,
                           CustomerLedgerEntryRepository ledgerRepository) {
        this.customerRepository = customerRepository;
        this.ledgerRepository = ledgerRepository;
    }

    @Transactional(readOnly = true)
    public List<Customer> list(UUID businessId) {
        return customerRepository.findByBusinessIdOrderByNameAsc(businessId);
    }

    @Transactional(readOnly = true)
    public Customer get(UUID businessId, UUID customerId) {
        return customerRepository.findByIdAndBusinessId(customerId, businessId)
                .orElseThrow(() -> ApiException.notFound("Customer not found."));
    }

    @Transactional
    public Customer create(UUID businessId, CreateCustomerRequest req) {
        Customer customer = new Customer();
        customer.setBusinessId(businessId);
        customer.setName(req.name().trim());
        customer.setPhone(trimToNull(req.phone()));
        customer.setLocation(trimToNull(req.location()));
        customer.setOutstandingBalance(BigDecimal.ZERO);
        return customerRepository.save(customer);
    }

    @Transactional
    public Customer update(UUID businessId, UUID customerId, UpdateCustomerRequest req) {
        Customer customer = get(businessId, customerId);
        customer.setName(req.name().trim());
        customer.setPhone(trimToNull(req.phone()));
        customer.setLocation(trimToNull(req.location()));
        return customer;
    }

    @Transactional(readOnly = true)
    public List<CustomerLedgerEntry> listLedger(UUID businessId, UUID customerId) {
        get(businessId, customerId);
        return ledgerRepository.findByBusinessIdAndCustomerIdOrderByCreatedAtDesc(businessId, customerId);
    }

    /**
     * Records a credit or repayment and updates the customer's running balance
     * atomically. Credit increases what is owed; repayment decreases it.
     */
    @Transactional
    public CustomerLedgerEntry recordLedgerEntry(UUID businessId, UUID userId, UUID customerId,
                                                 RecordLedgerRequest req) {
        Customer customer = get(businessId, customerId);
        BigDecimal signed = req.type() == LedgerEntryType.CREDIT ? req.amount() : req.amount().negate();
        BigDecimal newBalance = customer.getOutstandingBalance().add(signed);
        customer.setOutstandingBalance(newBalance);

        CustomerLedgerEntry entry = new CustomerLedgerEntry();
        entry.setBusinessId(businessId);
        entry.setCustomerId(customerId);
        entry.setType(req.type());
        entry.setAmount(req.amount());
        entry.setBalanceAfter(newBalance);
        entry.setNote(trimToNull(req.note()));
        entry.setCreatedBy(userId);
        return ledgerRepository.save(entry);
    }

    private String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
