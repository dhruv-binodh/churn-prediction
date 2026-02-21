# =============================================================================
# R ANALYSIS: Logistic Regression Cross-Validation
# Telecom Customer Churn Prediction
# Week 3 - Task 3.5: Cross-language model comparison
# =============================================================================

# Install packages if needed (uncomment first time)
# install.packages(c("tidymodels", "caret", "ggplot2", "dplyr", "ROCR", "readr"))

library(tidymodels)
library(readr)
library(dplyr)
library(ggplot2)
library(caret)
library(ROCR)

cat("=============================================================\n")
cat("  R LOGISTIC REGRESSION - CHURN PREDICTION\n")
cat("=============================================================\n\n")

# --- 1. Load Data ---
df <- read_csv("../data/telco_cleaned.csv", show_col_types = FALSE)
cat("Dataset loaded:", nrow(df), "rows,", ncol(df), "columns\n\n")

# --- 2. Prepare Data ---
df$Churn <- as.factor(df$Churn)
df$TotalCharges <- as.numeric(df$TotalCharges)
df$TotalCharges[is.na(df$TotalCharges)] <- 0

# Select features
df_model <- df %>%
  select(Churn, tenure, MonthlyCharges, TotalCharges, SeniorCitizen,
         Contract, InternetService, PaymentMethod, PaperlessBilling,
         gender, Partner, Dependents, OnlineSecurity, TechSupport,
         StreamingTV, StreamingMovies)

cat("Features selected:", ncol(df_model) - 1, "\n")
cat("Target distribution:\n")
print(table(df_model$Churn))
cat("\n")

# --- 3. Train-Test Split (same 80/20 as Python) ---
set.seed(42)
data_split <- initial_split(df_model, prop = 0.8, strata = Churn)
train_data <- training(data_split)
test_data <- testing(data_split)

cat("Training set:", nrow(train_data), "rows\n")
cat("Test set:    ", nrow(test_data), "rows\n\n")

# --- 4. Tidymodels Approach ---
cat("=============================================================\n")
cat("  METHOD 1: TIDYMODELS LOGISTIC REGRESSION\n")
cat("=============================================================\n\n")

# Define recipe (preprocessing)
churn_recipe <- recipe(Churn ~ ., data = train_data) %>%
  step_dummy(all_nominal_predictors()) %>%
  step_normalize(all_numeric_predictors()) %>%
  step_zv(all_predictors())

# Define model specification
lr_spec <- logistic_reg(penalty = 0, mixture = 1) %>%
  set_engine("glm") %>%
  set_mode("classification")

# Create workflow
lr_workflow <- workflow() %>%
  add_recipe(churn_recipe) %>%
  add_model(lr_spec)

# 5-Fold Cross-Validation
set.seed(42)
cv_folds <- vfold_cv(train_data, v = 5, strata = Churn)

cv_results <- fit_resamples(
  lr_workflow,
  resamples = cv_folds,
  metrics = metric_set(roc_auc, accuracy, sensitivity, specificity),
  control = control_resamples(save_pred = TRUE)
)

# Print CV results
cv_metrics <- collect_metrics(cv_results)
cat("5-Fold Cross-Validation Results:\n")
cat("--------------------------------\n")
print(cv_metrics)
cat("\n")

cv_auc <- cv_metrics %>% filter(.metric == "roc_auc") %>% pull(mean)
cat("CV ROC-AUC:", round(cv_auc, 4), "\n\n")

# --- 5. Fit Final Model on Full Training Set ---
lr_fit <- fit(lr_workflow, data = train_data)

# Predictions on test set
test_preds <- predict(lr_fit, test_data, type = "prob") %>%
  bind_cols(predict(lr_fit, test_data)) %>%
  bind_cols(test_data %>% select(Churn))

# --- 6. Test Set Evaluation ---
cat("=============================================================\n")
cat("  TEST SET EVALUATION\n")
cat("=============================================================\n\n")

# ROC-AUC
test_auc <- roc_auc(test_preds, truth = Churn, .pred_Yes)
cat("Test ROC-AUC:", round(test_auc$.estimate, 4), "\n")

# Accuracy
test_acc <- accuracy(test_preds, truth = Churn, .pred_class)
cat("Test Accuracy:", round(test_acc$.estimate, 4), "\n")

# Sensitivity (Recall)
test_sens <- sensitivity(test_preds, truth = Churn, .pred_class)
cat("Test Recall:  ", round(test_sens$.estimate, 4), "\n")

# Specificity
test_spec <- specificity(test_preds, truth = Churn, .pred_class)
cat("Test Specificity:", round(test_spec$.estimate, 4), "\n\n")

# Confusion Matrix
cat("Confusion Matrix:\n")
conf_mat_result <- conf_mat(test_preds, truth = Churn, .pred_class)
print(conf_mat_result)
cat("\n")

# --- 7. Caret Approach (for comparison) ---
cat("=============================================================\n")
cat("  METHOD 2: CARET LOGISTIC REGRESSION\n")
cat("=============================================================\n\n")

# Set up cross-validation
train_control <- trainControl(
  method = "cv",
  number = 5,
  classProbs = TRUE,
  summaryFunction = twoClassSummary,
  savePredictions = TRUE
)

# Caret needs valid R variable names for factor levels
train_caret <- train_data
train_caret$Churn <- factor(
  ifelse(train_caret$Churn == "Yes", "Churn", "NoChurn"),
  levels = c("NoChurn", "Churn")
)

test_caret <- test_data
test_caret$Churn <- factor(
  ifelse(test_caret$Churn == "Yes", "Churn", "NoChurn"),
  levels = c("NoChurn", "Churn")
)

set.seed(42)
caret_model <- train(
  Churn ~ .,
  data = train_caret,
  method = "glm",
  family = "binomial",
  trControl = train_control,
  metric = "ROC"
)

cat("Caret 5-Fold CV Results:\n")
print(caret_model$results)
cat("\nCaret CV ROC-AUC:", round(caret_model$results$ROC, 4), "\n")

# Caret test predictions
caret_preds <- predict(caret_model, test_caret, type = "prob")
caret_pred_class <- predict(caret_model, test_caret)

caret_cm <- confusionMatrix(caret_pred_class, test_caret$Churn, positive = "Churn")
cat("\nCaret Test Accuracy:", round(caret_cm$overall["Accuracy"], 4), "\n")
cat("Caret Test Sensitivity:", round(caret_cm$byClass["Sensitivity"], 4), "\n")
cat("Caret Test Specificity:", round(caret_cm$byClass["Specificity"], 4), "\n\n")

# --- 8. Generate Plots ---
cat("Generating plots...\n")

# ROC Curve
pred_obj <- prediction(test_preds$.pred_Yes, 
                        ifelse(test_preds$Churn == "Yes", 1, 0))
perf_roc <- performance(pred_obj, "tpr", "fpr")
perf_auc <- performance(pred_obj, "auc")

png("../reports/viz_r_roc_curve.png", width = 800, height = 600, res = 120)
plot(perf_roc, 
     main = paste0("R Logistic Regression ROC Curve\n(AUC = ", 
                    round(perf_auc@y.values[[1]], 4), ")"),
     col = "#3498db", lwd = 3,
     xlab = "False Positive Rate",
     ylab = "True Positive Rate")
abline(a = 0, b = 1, lty = 2, col = "gray50")
grid()
dev.off()
cat("ROC curve saved.\n")

# Coefficient plot
lr_model_obj <- extract_fit_engine(lr_fit)
coef_df <- data.frame(
  Feature = names(coef(lr_model_obj))[-1],
  Coefficient = as.numeric(coef(lr_model_obj)[-1])
) %>%
  mutate(Abs_Coef = abs(Coefficient)) %>%
  arrange(desc(Abs_Coef)) %>%
  head(15)

png("../reports/viz_r_coefficients.png", width = 900, height = 700, res = 120)
ggplot(coef_df, aes(x = reorder(Feature, Coefficient), y = Coefficient,
                     fill = ifelse(Coefficient > 0, "Increases Churn", "Decreases Churn"))) +
  geom_col(color = "black", linewidth = 0.3) +
  scale_fill_manual(values = c("Increases Churn" = "#e74c3c", 
                                "Decreases Churn" = "#2ecc71")) +
  coord_flip() +
  labs(title = "R Logistic Regression - Top 15 Coefficients",
       x = "Feature", y = "Coefficient Value", fill = "Direction") +
  theme_minimal(base_size = 12) +
  theme(plot.title = element_text(face = "bold", hjust = 0.5))
dev.off()
cat("Coefficient plot saved.\n")

# --- 9. Summary Comparison ---
cat("\n=============================================================\n")
cat("  CROSS-LANGUAGE COMPARISON SUMMARY\n")
cat("=============================================================\n\n")
cat("Metric              | R (tidymodels) | Python (sklearn)\n")
cat("--------------------|----------------|------------------\n")
cat(sprintf("CV ROC-AUC          | %.4f         | See Python notebook\n", cv_auc))
cat(sprintf("Test ROC-AUC        | %.4f         | See Python notebook\n", test_auc$.estimate))
cat(sprintf("Test Recall         | %.4f         | See Python notebook\n", test_sens$.estimate))
cat(sprintf("Test Accuracy       | %.4f         | See Python notebook\n", test_acc$.estimate))
cat("\nNote: Minor differences are expected due to:\n")
cat("  - Different optimization algorithms (IRLS in R vs L-BFGS in Python)\n")
cat("  - Different random seed handling for train/test split\n")
cat("  - R uses no regularization by default; Python uses L2\n")

# Save results to CSV for Python comparison
results_df <- data.frame(
  Language = "R",
  Method = "tidymodels",
  CV_ROC_AUC = round(cv_auc, 4),
  Test_ROC_AUC = round(test_auc$.estimate, 4),
  Test_Accuracy = round(test_acc$.estimate, 4),
  Test_Recall = round(test_sens$.estimate, 4),
  Test_Specificity = round(test_spec$.estimate, 4)
)

write.csv(results_df, "../reports/r_model_results.csv", row.names = FALSE)
cat("\nResults saved to reports/r_model_results.csv\n")

cat("\n=============================================================\n")
cat("  R ANALYSIS COMPLETE\n")
cat("=============================================================\n")