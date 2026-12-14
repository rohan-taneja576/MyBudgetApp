import { useState } from "react";
import { Pressable, View } from "react-native";

import { AppText } from "@/src/components/AppText";
import { Banner } from "@/src/components/Banner";
import { ConfirmDialog } from "@/src/components/ConfirmDialog";
import { CustomButton } from "@/src/components/CustomButton";
import { Icon } from "@/src/components/Icon";
import { Screen } from "@/src/components/Screen";
import { Surface } from "@/src/components/Surface";
import { TextField } from "@/src/components/TextField";
import { useBudget } from "@/src/context/BudgetContext";
import { useTheme } from "@/src/context/ThemeContext";
import {
  openAuth,
  openCategories,
  openMonthBudget,
  openRecurring,
} from "@/src/navigation/routes";
import type { AppData } from "@/src/types/budget";
import {
  formatINR,
  parseMoney,
  sanitizeAmountInput,
} from "@/src/utils/currency";
import { formatDateTime, formatMonthLabel } from "@/src/utils/date";
import { errorMessage } from "@/src/utils/errors";

function Row({
  icon,
  label,
  value,
  onPress,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const content = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 14,
      }}
    >
      <Icon name={icon} size={20} color={colors.primary} />
      <View style={{ flex: 1 }}>
        <AppText variant="body" style={{ fontWeight: "600" }}>
          {label}
        </AppText>
      </View>
      {value ? (
        <AppText
          variant="caption"
          muted
          numberOfLines={1}
          style={{ maxWidth: 140 }}
        >
          {value}
        </AppText>
      ) : null}
      {onPress ? (
        <Icon name="chevron-right" size={18} color={colors.textMuted} />
      ) : null}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {content}
    </Pressable>
  );
}

export function ManageScreen() {
  const budget = useBudget();
  const { mode, setTheme, colors } = useTheme();
  const [editorOpen, setEditorOpen] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");
  const [budgetError, setBudgetError] = useState<string | undefined>();
  const [cloudMessage, setCloudMessage] = useState<string | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"backup" | "restore" | null>(null);
  const [pendingRestore, setPendingRestore] = useState<AppData | null>(null);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const activeRecurring = budget.data.recurringExpenses.filter(
    (item) => item.active,
  ).length;

  const saveTotal = () => {
    const amount = parseMoney(budgetInput, true);
    if (amount === null) {
      setBudgetError("Enter a total budget of zero or more.");
      return;
    }
    try {
      budget.setTotalMonthlyBudget(amount);
      setEditorOpen(false);
    } catch (error) {
      setBudgetError(errorMessage(error, "Could not update the budget."));
    }
  };

  const backup = async () => {
    setCloudError(null);
    setCloudMessage(null);
    if (!budget.account) {
      openAuth();
      return;
    }
    setBusy("backup");
    try {
      await budget.backupNow();
      setCloudMessage("Backup saved to your account.");
    } catch (error) {
      setCloudError(errorMessage(error, "Backup could not be completed."));
    } finally {
      setBusy(null);
    }
  };

  const restore = async () => {
    setCloudError(null);
    setCloudMessage(null);
    if (!budget.account) {
      openAuth();
      return;
    }
    setBusy("restore");
    try {
      const cloud = await budget.fetchCloudBackup();
      setPendingRestore(cloud);
    } catch (error) {
      setCloudError(errorMessage(error, "Restore could not be completed."));
    } finally {
      setBusy(null);
    }
  };

  const localIsNewer =
    pendingRestore !== null &&
    Date.parse(budget.data.updatedAt) > Date.parse(pendingRestore.updatedAt);

  return (
    <Screen>
      <AppText variant="title">Manage</AppText>
      <AppText variant="label" muted>
        Budget
      </AppText>
      <Surface padded={false} style={{ paddingHorizontal: 16 }}>
        <Row
          icon="wallet-outline"
          label="Default total budget"
          value={formatINR(budget.data.settings.totalMonthlyBudget)}
          onPress={() => {
            setBudgetInput(String(budget.data.settings.totalMonthlyBudget));
            setBudgetError(undefined);
            setEditorOpen(true);
          }}
        />
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Row
          icon="calendar-month-outline"
          label={`${formatMonthLabel(budget.viewMonth)} budget`}
          value={budget.summary.customized ? "Custom" : "Default"}
          onPress={() => openMonthBudget(budget.viewMonth)}
        />
      </Surface>
      {editorOpen ? (
        <Surface style={{ gap: 12 }}>
          <TextField
            label="Default total monthly budget"
            value={budgetInput}
            onChangeText={(value) => {
              setBudgetInput(sanitizeAmountInput(value));
              setBudgetError(undefined);
            }}
            keyboardType="decimal-pad"
            prefix="₹"
            error={budgetError}
            hint="Applies to every month that still uses the default budget."
          />
          <CustomButton label="Save total budget" onPress={saveTotal} />
          <CustomButton
            label="Cancel"
            variant="ghost"
            onPress={() => setEditorOpen(false)}
          />
        </Surface>
      ) : null}

      <AppText variant="label" muted>
        Categories and recurring
      </AppText>
      <Surface padded={false} style={{ paddingHorizontal: 16 }}>
        <Row
          icon="shape-outline"
          label="Categories"
          value={String(budget.data.categories.length)}
          onPress={openCategories}
        />
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Row
          icon="repeat"
          label="Recurring expenses"
          value={`${activeRecurring} active`}
          onPress={openRecurring}
        />
      </Surface>

      <AppText variant="label" muted>
        Appearance
      </AppText>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setTheme("light")}
          style={{ flex: 1 }}
        >
          <Surface
            style={{
              gap: 6,
              borderColor: mode === "light" ? colors.primary : colors.border,
              borderWidth: mode === "light" ? 2 : 1,
            }}
          >
            <Icon name="white-balance-sunny" size={20} color={colors.primary} />
            <AppText variant="body" style={{ fontWeight: "700" }}>
              Premium Minimal
            </AppText>
            <AppText variant="caption" muted>
              Warm paper, sage accents
            </AppText>
          </Surface>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setTheme("dark")}
          style={{ flex: 1 }}
        >
          <Surface
            style={{
              gap: 6,
              borderColor: mode === "dark" ? colors.primary : colors.border,
              borderWidth: mode === "dark" ? 2 : 1,
            }}
          >
            <Icon name="weather-night" size={20} color={colors.primary} />
            <AppText variant="body" style={{ fontWeight: "700" }}>
              Modern Dark
            </AppText>
            <AppText variant="caption" muted>
              Charcoal and muted green
            </AppText>
          </Surface>
        </Pressable>
      </View>

      <AppText variant="label" muted>
        Cloud backup
      </AppText>
      {!budget.firebaseConfigured ? (
        <Banner message="Add Firebase keys to a .env file to back up this phone. MyBudget already keeps everything on the device." />
      ) : (
        <Surface style={{ gap: 12 }}>
          <Row
            icon="account-outline"
            label="Account"
            value={
              budget.authReady
                ? (budget.account?.email ?? "Signed out")
                : "Checking"
            }
            onPress={openAuth}
          />
          <Row
            icon="cloud-upload-outline"
            label="Last successful backup"
            value={
              budget.data.settings.lastBackupAt
                ? formatDateTime(budget.data.settings.lastBackupAt)
                : "Never"
            }
          />
          {cloudMessage ? <Banner message={cloudMessage} /> : null}
          {cloudError ? <Banner tone="danger" message={cloudError} /> : null}
          <CustomButton
            label="Back up now"
            icon="cloud-upload-outline"
            loading={busy === "backup"}
            onPress={() => void backup()}
          />
          <CustomButton
            label="Restore from cloud"
            icon="cloud-download-outline"
            variant="secondary"
            loading={busy === "restore"}
            onPress={() => void restore()}
          />
          {budget.account ? (
            <CustomButton
              label="Log out"
              variant="ghost"
              onPress={() => setLogoutOpen(true)}
            />
          ) : null}
        </Surface>
      )}
      <AppText variant="caption" muted center>
        MyBudget 1.0.0 · Expenses stay on this phone until you back them up.
      </AppText>

      <ConfirmDialog
        visible={pendingRestore !== null}
        title={localIsNewer ? "This phone is newer" : "Restore backup"}
        message={
          localIsNewer
            ? `This phone has newer changes than the backup from ${pendingRestore ? formatDateTime(pendingRestore.updatedAt) : ""}. Restoring replaces the data on this phone.`
            : `Replace the data on this phone with the cloud backup from ${pendingRestore ? formatDateTime(pendingRestore.updatedAt) : ""}?`
        }
        confirmLabel="Restore"
        destructive={localIsNewer}
        onCancel={() => setPendingRestore(null)}
        onConfirm={() => {
          if (pendingRestore) void budget.applyCloudData(pendingRestore);
          setPendingRestore(null);
          setCloudMessage("Cloud backup restored on this phone.");
        }}
      />
      <ConfirmDialog
        visible={logoutOpen}
        title="Log out"
        message="You will be signed out of cloud backup. Expenses already saved on this phone stay here."
        confirmLabel="Log out"
        onCancel={() => setLogoutOpen(false)}
        onConfirm={() => {
          setLogoutOpen(false);
          void budget
            .signOutAccount()
            .catch((error) =>
              setCloudError(errorMessage(error, "Could not log out.")),
            );
        }}
      />
    </Screen>
  );
}
