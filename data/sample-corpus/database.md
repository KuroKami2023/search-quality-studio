# Database Indexing

Create indexes on columns used in WHERE clauses. Composite indexes should match query column order. Avoid over-indexing write-heavy tables. Use EXPLAIN to verify query plans.

# Backup Strategy

Perform daily full backups and hourly incremental backups. Store backups in a separate region. Test restore procedures monthly. Retain backups for 30 days.
