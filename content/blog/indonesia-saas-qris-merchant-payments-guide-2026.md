---
title: "QRIS Payments for Indonesian SaaS Founders"
slug: indonesia-saas-qris-merchant-payments-guide-2026
date: "2026-12-14"
updated: "2026-12-16"
author: Josh Morrow
authorRole: Founder, BSTC
category: guide
readTime: "8 min"
tags: ["indonesia", "qris", "payments", "saas", "startup", "founders"]
excerpt: "A founder's source-led checklist for deciding whether QRIS fits an Indonesian SaaS checkout, with merchant onboarding, fees and reconciliation questions."
keyTakeaways:
  - "QRIS is a Bank Indonesia QR payment standard; a founder still applies through a licensed payment service provider."
  - "The provider verifies the merchant and supplies the merchant ID and code; terms and additional requirements can differ by provider."
  - "Check the current merchant discount rate, settlement, refunds and renewal flow against the SaaS billing model before launch."
seo:
  title: "QRIS Payments for Indonesian SaaS Founders"
  description: "Check QRIS onboarding, Bank Indonesia rates, provider terms, settlement and renewals before adding QR checkout to an Indonesian SaaS product."
  keywords: ["QRIS payments SaaS Indonesia", "QRIS merchant onboarding startup", "QRIS merchant discount rate 2026", "QRIS subscription payments", "Indonesia QR checkout founders", "Bank Indonesia QRIS provider"]
faq:
  - question: "Can an Indonesian SaaS startup accept QRIS payments?"
    answer: "A startup can ask a Bank Indonesia-licensed QRIS payment service provider to assess its business and use case. The provider checks merchant documents and decides onboarding and product terms. A QRIS logo or company registration alone does not guarantee acceptance."
  - question: "How does a startup obtain a QRIS merchant code?"
    answer: "Bank Indonesia says to choose a licensed QRIS payment service provider, submit the business data and documents that provider requests, and wait for verification. The provider then creates a Merchant ID and QRIS code and explains how to manage incoming payments."
  - question: "Does QRIS automatically handle a monthly SaaS subscription?"
    answer: "Do not assume it does. Ask the provider how an invoice, customer authorisation, repeat payment, failed payment, refund and cancellation would work for the specific product. Test the full renewal flow before promising automatic billing."
  - question: "What QRIS merchant fee should a founder budget in December 2026?"
    answer: "Bank Indonesia's October 2026 merchant discount rate policy varies by merchant category and transaction amount. Check the current official rate table and the provider's separate terms for the startup's classification and expected ticket sizes before setting a price."
  - question: "Can an Indonesian QRIS merchant receive a foreign visitor's payment?"
    answer: "Bank Indonesia says an existing QRIS code may receive payments from tourists using participating partner-country apps, with the merchant paid in rupiah. Confirm that the selected provider supports the relevant cross-border route; this does not by itself solve overseas SaaS invoicing or recurring billing."
  - question: "Should an Indonesian SaaS team launch cards or QRIS first?"
    answer: "Test both against one buyer segment and billing job. Compare actual buyer preference, merchant eligibility, checkout completion, fees, settlement, refunds, disputes and repeat-payment support under the provider's current terms. A QRIS scan and a stored-card subscription are different flows; neither is universally first."
---

**An Indonesian SaaS founder should treat QRIS as a payment channel to test with a licensed provider, not as an automatic subscription system.** Bank Indonesia's [merchant setup guide](https://www.bi.go.id/id/publikasi/ruang-media/cerita-bi/Pages/cara-membuat-QRIS.aspx), checked 14 December 2026, says the merchant chooses a licensed payment service provider, supplies that provider's requested business documents, waits for verification and receives a Merchant ID and QR code. It also warns that registration costs and requirements may differ by provider.

The founder's decision is whether this channel serves the actual customer and billing job. A café point-of-sale transaction, a one-off software invoice and a recurring B2B subscription have different payment, evidence and support needs. The [B2B SaaS pricing guide](/blog/b2b-saas-pricing-emerging-markets-founder-guide-2026) helps define the package and payment event; this page tests whether QRIS is a fit for that event. It does not promise that every startup, foreign-owned company or subscription model is eligible with a particular provider.

## TL;DR

- Ask buyers in Indonesia how they already pay for this kind of software.
- Check a QRIS provider's Bank Indonesia licence and merchant onboarding terms.
- Confirm the applicant entity, product, settlement account and documents required.
- Model the current merchant discount rate and any provider-specific terms at real invoice amounts.
- Test invoice matching, failure, refund and renewal before publishing a billing promise.
- Keep QRIS distinct from card, transfer and overseas subscription decisions.

## Define the checkout job first

Write the payment event in plain language: "The customer pays [amount] for [product and period] on [date], receives [invoice or receipt], and access changes when [confirmation event] occurs." If the product is bought once, the job may be a one-off checkout. If it renews monthly, the job also includes authorisation, reminders, failed-payment handling, cancellation and a new invoice. A QR code displayed at checkout does not by itself specify those later steps.

For a B2B sale, ask who in the buyer organisation can approve the spend and what procurement evidence is required. A customer may need an invoice, tax details, a purchase order or a bank transfer rather than a QR checkout. For a consumer app, ask how a user expects to pay on a mobile screen and how they will see confirmation. Do a small, consent-based buyer test instead of assuming the channel from general QRIS adoption figures.

Keep the customer promise modest until the full flow works. "QRIS accepted" should mean the correct merchant can receive and reconcile a test payment. "Automatic monthly subscription" requires a tested repeat-payment and cancellation mechanism under the provider's current terms. Do not infer one from the other.

### Compare cards and QRIS for one Indonesian buyer segment

Bank Indonesia defines [QRIS](https://www.bi.go.id/en/fungsi-utama/sistem-pembayaran/ritel/kanal-layanan/QRIS/default.aspx) as a QR payment standard used through licensed payment providers. A provider may also offer cards, but the product flows differ. For example, [Xendit's current method matrix](https://docs.xendit.co/docs/available-payment-methods) lists QRIS as a customer-presented IDR payment without a saved credential or merchant-initiated charge, while its [card recurring documentation](https://docs.xendit.co/docs/cards-recurring-and-merchant-initiated-transactions) describes a token-based repeat charge. These are examples of one provider's documented capabilities, not a promise that a particular merchant will be enabled.

Run a small buyer test for one invoice amount and one renewal scenario. Record who can pay, where the checkout fails, the written provider fee and settlement term, refund and dispute process, invoice matching and customer support effort. Compare total completed and reconciled purchases, not only the displayed transaction fee. If procurement requires a bank transfer or purchase order, include that route too. Confirm current merchant eligibility and terms with the provider before publishing a payment promise.

## Apply through a licensed provider

Bank Indonesia's [QRIS overview](https://www.bi.go.id/en/fungsi-utama/sistem-pembayaran/ritel/kanal-layanan/qris/default.aspx) describes QRIS as the national QR payment standard and identifies payment service providers in transaction processing. Its [merchant instructions](https://www.bi.go.id/id/publikasi/ruang-media/cerita-bi/Pages/cara-membuat-QRIS.aspx) say a merchant chooses a provider licensed by Bank Indonesia, supplies the business data and documents that provider requests, then receives a Merchant ID and QRIS code after verification.

Compare providers on the terms that affect the product rather than on a logo list alone. Ask for the legal entity and settlement-account requirements, supported business categories, online versus in-person use, API or hosted checkout options, transaction and daily limits, settlement timing, dispute and refund process, account support and any additional charges. Ask how the provider's classification of the startup affects the rate. Record the answer and its date; provider products and eligibility can change.

If the SaaS business is a PT PMA or uses another entity structure, bring the current documents to the provider instead of assuming that incorporation automatically grants payment acceptance. The [PT PMA guide](/blog/pt-pma-indonesia-founder-playbook-2026) covers the company decision; the provider must still verify the proposed merchant. A founder handling overseas invoices should also compare the separate [cross-border B2B contract questions](/blog/cross-border-b2b-contract-questions-sea-2026).

## Model the current merchant discount rate

Bank Indonesia's [merchant-rate update effective 1 October 2026](https://www.bi.go.id/id/publikasi/ruang-media/cerita-bi/Pages/mdr-qris.aspx) varies the merchant discount rate by merchant category and transaction amount. The published regular-merchant table shows a 0% rate for eligible micro-business transactions up to Rp500,000 and 0.3% above that amount; for small, medium and large regular merchants it shows 0% up to Rp100,000 and 0.7% above. Those thresholds are not a statement about the startup's category. Confirm its classification and the current official table with the chosen provider before using a figure in a price plan.

The same [Bank Indonesia explanation](https://www.bi.go.id/id/publikasi/ruang-media/cerita-bi/Pages/mdr-qris.aspx) says the merchant bears the QRIS discount rate and must not pass that charge to the customer. Include it in the merchant's own pricing model and get provider advice on any separate charge before publishing a checkout total.

A simple worksheet can use realistic invoice amounts without guessing category: list expected ticket sizes, the provider's written classification, the applicable published rate, any separate provider charges, settlement date and the amount actually received. Run it for a small first invoice, a normal subscription invoice and a refund. If an invoice crosses a published threshold, use the rate for that transaction according to the provider's terms; do not apply a one-size percentage to every customer.

An older provider page or an English overview may not show the latest small-business threshold. Use the dated Bank Indonesia rate update and the live provider agreement for a current quote. The government rate is one input to unit economics; support work, failed payments and invoicing also cost time.

## Test reconciliation and customer support

The payment succeeds only when the customer, invoice and merchant settlement record can be matched. Ask the provider what identifier the application receives, when the transaction is final, how exceptions appear and how a refund is requested. Test a successful payment, a customer who closes the page midway, a duplicate attempt and a refund using permitted test methods or small real transactions. Avoid moving live customer data into an unapproved spreadsheet to debug the flow.

For a hosted software product, record what happens to access while a payment is pending and what happens if a month-end renewal does not arrive. A human support route should let a customer supply a transaction reference without sending sensitive credentials. The [email versus messaging support guide](/blog/email-vs-messaging-saas-support-sea-2026) can help design that contact and escalation path. Tie the billing state to a verified provider event, not a screenshot supplied by a buyer.

If the product serves businesses, confirm the legal invoice issuer and whether the account receiving funds belongs to that entity. The provider may have its own transaction report, while the startup has its own sales ledger. Reconcile both regularly and keep the source data needed for accounting. Ask an accountant about the applicable tax document; this guide does not infer tax treatment from the QRIS payment method.

## Treat cross-border use as a separate check

Bank Indonesia's [QRIS cross-border explanation](https://www.bi.go.id/en/fungsi-utama/sistem-pembayaran/ritel/kanal-layanan/qris/qris-antarnegara/default.aspx) says an Indonesian merchant may use its existing code to accept a visitor's participating foreign payment app, with the merchant receiving rupiah. It specifically advises reconfirming cross-border support with the selected provider. This may help a tourist pay a local merchant; it does not establish that a remote overseas company can be invoiced, that every foreign app works, or that recurring international SaaS billing is covered.

Ask which countries and apps are live for the chosen provider, what currency the customer sees, what exchange and refund information is available, and how the startup will issue the invoice. If the customer is an overseas procurement team, compare other payment routes on the same invoice and contract requirements. Do not promise "global payments" based on a QRIS cross-border tourism example.

## Make a launch decision with evidence

Use a short decision record: buyer payment preference, provider licence check, merchant category, written offer, fee worksheet, test transactions, settlement and refund evidence, owner of support and a review date. Publish the method only if the invoice and renewal experience work for the intended customer. If the provider cannot support the model, keep another payment route and record why QRIS was deferred.

For founders comparing payment operations, [current free BSTC events](/events) offer a place to ask peers how they tested a checkout. Use the [owned community signup](/join?src=blog-indonesia-saas-qris-merchant-payments-guide-2026-inline) if the conversation is useful. Guests order and pay for their own food and drinks. A peer's provider experience is a question to investigate, not an eligibility guarantee for a different business.

## Frequently asked questions

### Can an Indonesian SaaS startup accept QRIS payments?
A startup can ask a Bank Indonesia-licensed QRIS payment service provider to assess its business and use case. The provider checks merchant documents and decides onboarding and product terms. A QRIS logo or company registration alone does not guarantee acceptance.

### How does a startup obtain a QRIS merchant code?
Bank Indonesia says to choose a licensed QRIS payment service provider, submit the business data and documents that provider requests, and wait for verification. The provider then creates a Merchant ID and QRIS code and explains how to manage incoming payments.

### Does QRIS automatically handle a monthly SaaS subscription?
Do not assume it does. Ask the provider how an invoice, customer authorisation, repeat payment, failed payment, refund and cancellation would work for the specific product. Test the full renewal flow before promising automatic billing.

### What QRIS merchant fee should a founder budget in December 2026?
Bank Indonesia's October 2026 merchant discount rate policy varies by merchant category and transaction amount. Check the current official rate table and the provider's separate terms for the startup's classification and expected ticket sizes before setting a price.

### Can an Indonesian QRIS merchant receive a foreign visitor's payment?
Bank Indonesia says an existing QRIS code may receive payments from tourists using participating partner-country apps, with the merchant paid in rupiah. Confirm that the selected provider supports the relevant cross-border route; this does not by itself solve overseas SaaS invoicing or recurring billing.

### Should an Indonesian SaaS team launch cards or QRIS first?
Test both against one buyer segment and billing job. Compare actual buyer preference, merchant eligibility, checkout completion, fees, settlement, refunds, disputes and repeat-payment support under the provider's current terms. A QRIS scan and a stored-card subscription are different flows; neither is universally first.

## Related reading

- [Money and banking in Bali for foreigners: cards, Wise, QRIS and local accounts](/blog/banking-in-bali-for-foreigners)
- [Indonesia e-commerce market map (2026)](/blog/indonesia-ecommerce-2026-founder-market-map)
- [Bali Startup & Tech Community (BSTC) overview](/community)
- [Upcoming BSTC events](/events)
- [Sponsor tiers (three tiers on /sponsors)](/sponsors)
- [Is BSTC free? Read the FAQ](/faq)
