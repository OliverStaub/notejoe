#!/bin/bash

# Create budget-related tables

# Categories table
appwrite databases create-collection \
  --database-id "notejoe" \
  --collection-id "category" \
  --name "Category"

appwrite databases create-string-attribute \
  --database-id "notejoe" \
  --collection-id "category" \
  --key "name" \
  --size 100 \
  --required true

appwrite databases create-string-attribute \
  --database-id "notejoe" \
  --collection-id "category" \
  --key "type" \
  --size 50 \
  --required true

appwrite databases create-string-attribute \
  --database-id "notejoe" \
  --collection-id "category" \
  --key "parentId" \
  --size 36 \
  --required false

appwrite databases create-string-attribute \
  --database-id "notejoe" \
  --collection-id "category" \
  --key "userId" \
  --size 36 \
  --required true

# Transactions table
appwrite databases create-collection \
  --database-id "notejoe" \
  --collection-id "transaction" \
  --name "Transaction"

appwrite databases create-string-attribute \
  --database-id "notejoe" \
  --collection-id "transaction" \
  --key "description" \
  --size 500 \
  --required true

appwrite databases create-float-attribute \
  --database-id "notejoe" \
  --collection-id "transaction" \
  --key "amount" \
  --required true

appwrite databases create-datetime-attribute \
  --database-id "notejoe" \
  --collection-id "transaction" \
  --key "date" \
  --required true

appwrite databases create-string-attribute \
  --database-id "notejoe" \
  --collection-id "transaction" \
  --key "categoryId" \
  --size 36 \
  --required false

appwrite databases create-string-attribute \
  --database-id "notejoe" \
  --collection-id "transaction" \
  --key "type" \
  --size 20 \
  --required true

appwrite databases create-boolean-attribute \
  --database-id "notejoe" \
  --collection-id "transaction" \
  --key "isRecurring" \
  --required true \
  --default false

appwrite databases create-string-attribute \
  --database-id "notejoe" \
  --collection-id "transaction" \
  --key "userId" \
  --size 36 \
  --required true

appwrite databases create-string-attribute \
  --database-id "notejoe" \
  --collection-id "transaction" \
  --key "statementId" \
  --size 36 \
  --required false

echo "Budget tables created successfully!"
