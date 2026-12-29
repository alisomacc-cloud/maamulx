import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  CreditCard,
  ShieldCheck,
  CalendarDays,
  Clock3,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Receipt,
  CalendarClock,
  Crown,
  ArrowUpRight,
  Landmark,
  Building2,
  Wallet,
  WifiOff,
  MessageCircle,
  Send,
  Upload,
  FileText,
  Smartphone,
  X,
  Paperclip,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import { useAuthStore } from "../lib/authStore";
import { useApp } from "../contexts/appContext";

/* =========================================================
   TYPES
========================================================= */

type SubscriptionRecord = Record<string, any>;
type AppLang = "so" | "en" | "am";

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
};

type CachedSubscriptionPayload = {
  business: SubscriptionRecord | null;
  subscriptions: SubscriptionRecord[];
  accessStatus: SubscriptionRecord | null;
  cachedAt: string;
};

/* =========================================================
   LANGUAGE / I18N (SOMALI / ENGLISH / AMHARIC)
========================================================= */

const COPY = {
  so: {
    notAvailable: "Lama hayo",
    notSpecified: "Aan la cayimin",
    noBusiness: "Akoonkaagu kuma xirna ganacsi / dugsi.",
    offlineNoCache:
      "Offline ayaad tahay mana jirto xog rukukn oo ku kaydsan qalabkan.",
    syncFailedCache:
      "Waxaa la muujinayaa xogta rukunka ee kaydsan maadaama isku-xirka tooska ahi uu fashilmay.",
    loadFailed: "Waa la waayay xogta rukunka. Fadlan mar kale isku day.",
    couldNotLoadTitle: "Subscription-ka lama soo rari karo",
    tryAgain: "Isku day mar kale",
    pageTitle: "Subscription",
    pageSubtitle: "Maamul qorshahaaga, tirinta tooska ah, iyo taariikhda lacag-bixinta",
    refresh: "Cusboonaysii",
    offlineBannerPrefix: "Offline ayaad tahay. Waxaa la muujinayaa xogta kaydsan",
    savedOn: "la kaydiyay",
    retrySync: "Isku day sync",
    graceTitle: "Grace Period — Muddada Kordhinta",
    graceDesc:
      "Subscription-ka dugsigaagu wuu dhacay, laakiin weli waxaad ku jirtaa muddada 7-da maalmood ee kordhinta. Fadlan cusboonaysii ka hor inta muddadu dhammaan.",
    graceDaysLeft: (days: number) =>
      `${days} maalmood ayaa ka harsan muddada kordhinta.`,
    graceProgressLabel: "Muddada Kordhinta (7 Maalmood)",
    graceEndsAt: "Muddada kordhintu waxay dhammaanaysaa",
    restrictedTitle: "Gelitaanka Subscription-ka waa la xaddiday",
    restrictedDesc:
      "Muddadii Grace Period way dhammaatay. Fadlan cusboonaysii rukunka ama la xiriir Platform Support. Xogta dugsigaaga lama tirtirayo.",
    lifetimeBannerTitle: "Heshiiska Lifetime waa shaqaynayaa",
    lifetimeBannerDesc:
      "Heshiiska Lifetime-ku waa mid shaqaynaya. Updates iyo technical support ayaa ku jira muddada heshiiska.",
    currentPlan: "Qorshaha Hadda",
    yourPackage: "Xirmadaada Rukumashada",
    lifetime: "Lifetime",
    trialBadge: "Tijaabo (Trial)",
    subscriptionPeriod: "Muddada rukunka",
    remaining: "ayaa harsan",
    countdownTitle: "Tirinta rukunka",
    countdownDesc: "Wakhtiga ka harsan inta uu dhacayo rukunkaagu",
    lifetimeSubTitle: "Subscription-ka Lifetime",
    lifetimeSubDesc: "Subscription-kaagu ma laha taariikh uu dhacayo.",
    expiredTitle: "Subscription-ku wuu dhacay",
    expiredDesc: "Muddadii rukunkaagu way dhammaatay.",
    days: "Maalmood",
    hours: "Saacadood",
    minutes: "Daqiiqado",
    seconds: "Ilbiriqsiyo",
    expirationDate: "Taariikhda dhicitaanka",
    expirationUnavailable: "Taariikhda dhicitaanka lama hayo",
    noEndDate: "Lama helin taariikh dhammaad oo sax ah.",
    detailsTitle: "Faahfaahinta Subscription-ka",
    planName: "Magaca Qorshaha",
    billingPeriod: "Muddada Lacag-bixinta",
    startDate: "Taariikhda Bilowga",
    endDate: "Taariikhda Dhammaadka",
    noExpiration: "Ma dhaco",
    paymentStatus: "Xaaladda Lacag-bixinta",
    paymentMethod: "Habka Lacag-bixinta",
    transactionRef: "Tixraaca Macaamilka",
    subscriptionType: "Nooca rukunka",
    lifetimeContract: "Heshiis Lifetime",
    freeTrial: "Tijaabo Bilaash ah",
    paidSubscription: "Subscription Lacag leh",
    historyTitle: "Taariikhda Subscription-ka",
    planCol: "Qorshe",
    amountCol: "Qaddarka",
    startCol: "Bilowga",
    endCol: "Dhammaadka",
    statusCol: "Xaaladda",
    refCol: "Tixraac",
    noHistoryTitle: "Ma jirto taariikh rukun",
    noHistoryDesc: "Diiwaanka rukunkuku wuxuu halkan ka muuqan doonaa marka uu diyaar noqdo.",
    renewTitle: "Cusboonaysii ama Kordhi Rukunka",
    noPaymentOptionsTitle: "Doorashooyinka lacag-bixinta weli ma diyaar garoobin",
    noPaymentOptionsDesc:
      "Maamulaha platform-ka waa inuu dejiyaa qorshayaasha dugsiga iyo hababka lacag-bixinta.",
    reloadPaymentOptions: "Dib u rar doorashooyinka lacag-bixinta",
    choosePlan: "Dooro Qorshaha Rukunka",
    amountToPay: "Qaddarka la bixinayo",
    paymentMethodLabel: "Habka Lacag-bixinta",
    paymentInstructions: "Tilmaamaha Lacag-bixinta",
    cashReceivedBy: "Cidda kaashka qaadaysa",
    cashLocation: "Goobta kaashka lagu wareejinayo",
    contact: "Xiriir",
    accountHolder: "Magaca Akoonka",
    accountOrPhone: "Akoon / Telefoon",
    branch: "Laan (Branch)",
    refLabel: "Lambarka Tixraaca / Voucher-ka",
    refPlaceholder: "Geli Transaction ID ama lambarka voucher-ka kaashka",
    cashNoUploadTitle: "Lacag Kaash ah — Looma baahna fayl soo rarid",
    cashNoUploadDesc:
      "Geli lambarka voucher-ka/tixraaca kaashka kor. Platform Admin ayaa xaqiijin doona rasiidhka ka hor ogolaanshaha.",
    uploadReceipt: "Soo rar Rasiidhka Lacag-bixinta",
    chooseReceipt: "Dooro faylka rasiidhka",
    receiptHint: "PNG, JPG ama PDF · Ugu badnaan 5 MB",
    pendingNoticePrefix: "Codsigaagu wuxuu ahaan doonaa",
    pendingWord: "Pending",
    pendingNoticeSuffix:
      "inta ay kooxda Platform-ku xaqiijinayso lacagta. Subscription-kaaga hadda lama beddeli doono ilaa la ogolaado.",
    submittingRequest: "Waa la dirayaa Codsiga...",
    submitPaymentRequest: "Dir Codsiga Lacag-bixinta",
    requestsTitle: "Codsiyada Lacag-bixinta & Taageerada",
    noRequestsTitle: "Weli ma jiraan codsiyo lacag-bixineed",
    noRequestsDesc:
      "Codsiyadaada la diray iyo natiijooyinka dib-u-eegista ayaa halkan ka muuqan doona.",
    paymentRequestFallback: "Codsiga lacag-bixinta",
    lifetimeDigitalContract: "Heshiiska Dijitaalka ah ee Lifetime",
    version: "Nooca",
    readTerms: "Akhri shuruudaha heshiiska oo dhan",
    agreeContract:
      "Waan akhriyay waana aqbalay Heshiiska Dijitaalka ah ee Lifetime, oo ay ku jiraan gelitaanka weligeed ah, updates-ka, taageerada farsamada iyo shuruudaha wareejinta.",
    accepting: "Waa la aqbalayaa...",
    acceptContract: "Aqbal Heshiiska Lifetime",
    acceptedWaiting: "Waa la aqbalay. Waxaa la sugayaa ogolaanshaha Super Admin.",
    contractActive:
      "Heshiisku waa shaqaynayaa — gelitaanka lifetime, updates iyo taageerada farsamada ayaa ku jira.",
    reason: "Sababta",
    receipt: "Rasiidh",
    cashVoucherRecorded: "Voucher kaash ah waa la diiwaangeliyay",
    chatWithPlatform: "La hadal Platform-ka",
    supportChatTitle: "Wada-hadalka Taageerada Platform-ka",
    supportChatSub: "Wada-hadalka codsiga lacag-bixinta",
    closeChat: "Xir chat-ka",
    loadingMessages: "Fariimaha waa la soo rarayaa...",
    noMessages: "Weli fariimo ma jiraan. Dir fariin si aad ula xiriirto Platform Team.",
    chatPlaceholder: "Qor fariin aad u dirayso Platform Support...",
    send: "Dir",
    renewalInfoTitle: "Cusboonaysiinta Subscription-ka",
    renewalInfoDesc:
      "Sii wad rukun-kaaga MaamulX School ERP si aad uga faa'iidaysato adeegyada maamulka dugsiga. Dooro qorshe kor, dhammaystir lacag-bixinta, kana la soco ogolaanshaha boggan.",
    statusLabels: {
      Active: "Shaqaynaya",
      "Expiring Soon": "Dhawaan Dhacaya",
      "Grace Period": "Grace Period",
      Restricted: "La Xaddiday",
      Lifetime: "Lifetime",
      Expired: "Dhacay",
      Pending: "La Sugayo",
      Suspended: "La Joojiyay",
      "Not Available": "Lama Hayo",
    } as Record<string, string>,
  },
  en: {
    notAvailable: "Not available",
    notSpecified: "Not specified",
    noBusiness: "Your account is not connected to a business.",
    offlineNoCache:
      "You are offline and no saved subscription data is available on this device.",
    syncFailedCache:
      "Showing saved subscription data because live synchronization failed.",
    loadFailed: "Unable to load subscription information. Please try again.",
    couldNotLoadTitle: "Could not load subscription",
    tryAgain: "Try again",
    pageTitle: "Subscription",
    pageSubtitle: "Manage your plan, live countdown, and billing history",
    refresh: "Refresh",
    offlineBannerPrefix: "You are offline. Showing cached subscription data",
    savedOn: "saved",
    retrySync: "Retry sync",
    graceTitle: "Grace Period — Extension Window",
    graceDesc:
      "Your school subscription has expired, but you are still inside the 7-day grace period. Please renew before it ends.",
    graceDaysLeft: (days: number) =>
      `${days} ${days === 1 ? "day" : "days"} remaining in the grace period.`,
    graceProgressLabel: "Grace Period Window (7 Days)",
    graceEndsAt: "Grace period ends on",
    restrictedTitle: "Subscription Access Restricted",
    restrictedDesc:
      "The grace period has ended. Please renew your subscription or contact Platform Support. Your school data is not deleted.",
    lifetimeBannerTitle: "Lifetime Contract Active",
    lifetimeBannerDesc:
      "Your Lifetime contract is active. Updates and technical support are included for the contract term.",
    currentPlan: "Current Plan",
    yourPackage: "Your subscription package",
    lifetime: "Lifetime",
    trialBadge: "Trial Subscription",
    subscriptionPeriod: "Subscription period",
    remaining: "remaining",
    countdownTitle: "Subscription Countdown",
    countdownDesc: "Time remaining until your subscription expires",
    lifetimeSubTitle: "Lifetime Subscription",
    lifetimeSubDesc: "Your subscription has no expiration date.",
    expiredTitle: "Subscription Expired",
    expiredDesc: "Your subscription period has ended.",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    expirationDate: "Expiration date",
    expirationUnavailable: "Expiration date unavailable",
    noEndDate: "No valid subscription end date was found.",
    detailsTitle: "Subscription Details",
    planName: "Plan Name",
    billingPeriod: "Billing Period",
    startDate: "Start Date",
    endDate: "End Date",
    noExpiration: "No Expiration",
    paymentStatus: "Payment Status",
    paymentMethod: "Payment Method",
    transactionRef: "Transaction Reference",
    subscriptionType: "Subscription Type",
    lifetimeContract: "Lifetime Contract",
    freeTrial: "Free Trial",
    paidSubscription: "Paid Subscription",
    historyTitle: "Subscription History",
    planCol: "Plan",
    amountCol: "Amount",
    startCol: "Start Date",
    endCol: "End Date",
    statusCol: "Status",
    refCol: "Reference",
    noHistoryTitle: "No subscription history",
    noHistoryDesc: "Subscription records will appear here when available.",
    renewTitle: "Renew or Upgrade Subscription",
    noPaymentOptionsTitle: "Payment options are not available yet",
    noPaymentOptionsDesc:
      "The platform administrator must configure active school plans and payment methods.",
    reloadPaymentOptions: "Reload payment options",
    choosePlan: "Choose Subscription Plan",
    amountToPay: "Amount to Pay",
    paymentMethodLabel: "Payment Method",
    paymentInstructions: "Payment Instructions",
    cashReceivedBy: "Cash Received By",
    cashLocation: "Cash Collection Location",
    contact: "Contact",
    accountHolder: "Account Holder",
    accountOrPhone: "Account / Phone",
    branch: "Branch",
    refLabel: "Payment Reference / Voucher Number",
    refPlaceholder: "Enter transaction ID or cash voucher number",
    cashNoUploadTitle: "Cash Payment — No Upload Required",
    cashNoUploadDesc:
      "Enter the cash voucher/reference number above. The Platform Admin will verify the physical cash receipt before approval.",
    uploadReceipt: "Upload Payment Receipt",
    chooseReceipt: "Choose receipt file",
    receiptHint: "PNG, JPG or PDF · Maximum 5 MB",
    pendingNoticePrefix: "Your request will remain",
    pendingWord: "Pending",
    pendingNoticeSuffix:
      "until the Platform Team verifies the payment. Your current subscription will not be changed until approval.",
    submittingRequest: "Submitting Request...",
    submitPaymentRequest: "Submit Payment Request",
    requestsTitle: "Payment Requests & Support",
    noRequestsTitle: "No payment requests yet",
    noRequestsDesc:
      "Your submitted requests and review results will appear here.",
    paymentRequestFallback: "Payment request",
    lifetimeDigitalContract: "Lifetime Digital Contract",
    version: "Version",
    readTerms: "Read full contract terms",
    agreeContract:
      "I have read and agree to the Lifetime Digital Contract, including lifetime access, updates, technical support and transfer conditions.",
    accepting: "Accepting...",
    acceptContract: "Accept Lifetime Contract",
    acceptedWaiting: "Accepted. Waiting for Super Admin approval.",
    contractActive:
      "Contract active — lifetime access, updates and technical support included.",
    reason: "Reason",
    receipt: "Receipt",
    cashVoucherRecorded: "Cash voucher recorded",
    chatWithPlatform: "Chat with Platform",
    supportChatTitle: "Platform Support Chat",
    supportChatSub: "Payment request conversation",
    closeChat: "Close chat",
    loadingMessages: "Loading messages...",
    noMessages: "No messages yet. Send a message to contact the Platform Team.",
    chatPlaceholder: "Write a message to Platform Support...",
    send: "Send",
    renewalInfoTitle: "Subscription Renewal",
    renewalInfoDesc:
      "Keep your MaamulX School ERP subscription active to continue using your school management features. Select a plan above, complete the payment, and track the approval from this page.",
    statusLabels: {
      Active: "Active",
      "Expiring Soon": "Expiring Soon",
      "Grace Period": "Grace Period",
      Restricted: "Restricted",
      Lifetime: "Lifetime",
      Expired: "Expired",
      Pending: "Pending",
      Suspended: "Suspended",
      "Not Available": "Not Available",
    } as Record<string, string>,
  },
  am: {
    notAvailable: "አይገኝም",
    notSpecified: "አልተገለጸም",
    noBusiness: "መለያዎ ከትምህርት ቤት / ንግድ ጋር አልተገናኘም።",
    offlineNoCache:
      "ኢንተርኔት የለም እንዲሁም በዚህ መሣሪያ ላይ የተቀመጠ የደንበኝነት ምዝገባ መረጃ የለም።",
    syncFailedCache:
      "የቀጥታ ማመሳሰል ስላልተሳካ የተቀመጠውን የደንበኝነት ምዝገባ መረጃ እያሳየን ነው።",
    loadFailed: "የደንበኝነት ምዝገባ መረጃን መጫን አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
    couldNotLoadTitle: "የደንበኝነት ምዝገባን መጫን አልተቻለም",
    tryAgain: "እንደገና ይሞክሩ",
    pageTitle: "የደንበኝነት ምዝገባ",
    pageSubtitle: "እቅድዎን፣ የቀጥታ ቆጠራን እና የክፍያ ታሪክዎን ያስተዳድሩ",
    refresh: "አድስ",
    offlineBannerPrefix: "ኢንተርኔት የለም። የተቀመጠውን መረጃ እያሳየን ነው",
    savedOn: "የተቀመጠው",
    retrySync: "ማመሳሰል ሞክር",
    graceTitle: "የእፎይታ ጊዜ — Grace Period",
    graceDesc:
      "የትምህርት ቤትዎ የደንበኝነት ምዝገባ ጊዜው አልፏል፣ ነገር ግን አሁንም በ7 ቀናት የእፎይታ ጊዜ ውስጥ ነዎት። እባክዎ ጊዜው ከማለቁ በፊት ያድሱ።",
    graceDaysLeft: (days: number) =>
      `በእፎይታ ጊዜው ${days} ቀናት ቀርተዋል።`,
    graceProgressLabel: "የእፎይታ ጊዜ (7 ቀናት)",
    graceEndsAt: "የእፎይታ ጊዜው የሚያበቃበት ቀን",
    restrictedTitle: "የደንበኝነት ምዝገባ መዳረሻ ተገድቧል",
    restrictedDesc:
      "የእፎይታ ጊዜው አብቅቷል። እባክዎ የደንበኝነት ምዝገባዎን ያድሱ ወይም Platform Support ያግኙ። የትምህርት ቤትዎ መረጃ አይሰረዝም።",
    lifetimeBannerTitle: "የዕድሜ ልክ ውል ንቁ ነው",
    lifetimeBannerDesc:
      "የዕድሜ ልክ ውልዎ ንቁ ነው። ዝማኔዎች እና የቴክኒክ ድጋፍ በውሉ ጊዜ ውስጥ ተካተዋል።",
    currentPlan: "የአሁኑ እቅድ",
    yourPackage: "የደንበኝነት ምዝገባ ጥቅልዎ",
    lifetime: "የዕድሜ ልክ",
    trialBadge: "የሙከራ ምዝገባ",
    subscriptionPeriod: "የምዝገባ ጊዜ",
    remaining: "ቀሪ",
    countdownTitle: "የደንበኝነት ምዝገባ ቆጠራ",
    countdownDesc: "የደንበኝነት ምዝገባዎ እስኪያበቃ የቀረው ጊዜ",
    lifetimeSubTitle: "የዕድሜ ልክ ምዝገባ",
    lifetimeSubDesc: "የደንበኝነት ምዝገባዎ የሚያበቃበት ቀን የለውም።",
    expiredTitle: "የደንበኝነት ምዝገባ ጊዜው አልፏል",
    expiredDesc: "የደንበኝነት ምዝገባ ጊዜዎ አብቅቷል።",
    days: "ቀናት",
    hours: "ሰዓታት",
    minutes: "ደቂቃዎች",
    seconds: "ሰከንዶች",
    expirationDate: "የሚያበቃበት ቀን",
    expirationUnavailable: "የሚያበቃበት ቀን አይገኝም",
    noEndDate: "ትክክለኛ የመጨረሻ ቀን አልተገኘም።",
    detailsTitle: "የደንበኝነት ምዝገባ ዝርዝሮች",
    planName: "የእቅድ ስም",
    billingPeriod: "የክፍያ ጊዜ",
    startDate: "የመጀመሪያ ቀን",
    endDate: "የመጨረሻ ቀን",
    noExpiration: "አያበቃም",
    paymentStatus: "የክፍያ ሁኔታ",
    paymentMethod: "የክፍያ መንገድ",
    transactionRef: "የግብይት ማጣቀሻ",
    subscriptionType: "የምዝገባ ዓይነት",
    lifetimeContract: "የዕድሜ ልክ ውል",
    freeTrial: "ነፃ ሙከራ",
    paidSubscription: "የተከፈለበት ምዝገባ",
    historyTitle: "የደንበኝነት ምዝገባ ታሪክ",
    planCol: "እቅድ",
    amountCol: "መጠን",
    startCol: "መጀመሪያ",
    endCol: "መጨረሻ",
    statusCol: "ሁኔታ",
    refCol: "ማጣቀሻ",
    noHistoryTitle: "የደንበኝነት ምዝገባ ታሪክ የለም",
    noHistoryDesc: "የምዝገባ መዝገቦች ሲገኙ እዚህ ይታያሉ።",
    renewTitle: "ምዝገባን ያድሱ ወይም ያሻሽሉ",
    noPaymentOptionsTitle: "የክፍያ አማራጮች ገና አልተዘጋጁም",
    noPaymentOptionsDesc:
      "የፕላትፎርም አስተዳዳሪው የትምህርት ቤት እቅዶችን እና የክፍያ መንገዶችን ማዋቀር አለበት።",
    reloadPaymentOptions: "የክፍያ አማራጮችን እንደገና ጫን",
    choosePlan: "የደንበኝነት ምዝገባ እቅድ ይምረጡ",
    amountToPay: "የሚከፈለው መጠን",
    paymentMethodLabel: "የክፍያ መንገድ",
    paymentInstructions: "የክፍያ መመሪያዎች",
    cashReceivedBy: "ጥሬ ገንዘብ የሚቀበለው",
    cashLocation: "የጥሬ ገንዘብ መሰብሰቢያ ቦታ",
    contact: "ስልክ / ግንኙነት",
    accountHolder: "የመለያ ባለቤት",
    accountOrPhone: "መለያ / ስልክ",
    branch: "ቅርንጫፍ",
    refLabel: "የክፍያ ማጣቀሻ / ቫውቸር ቁጥር",
    refPlaceholder: "Transaction ID ወይም የጥሬ ገንዘብ ቫውቸር ቁጥር ያስገቡ",
    cashNoUploadTitle: "የጥሬ ገንዘብ ክፍያ — ፋይል መስቀል አያስፈልግም",
    cashNoUploadDesc:
      "የጥሬ ገንዘብ ቫውቸር/ማጣቀሻ ቁጥሩን ከላይ ያስገቡ። Platform Admin ከማጽደቁ በፊት ደረሰኙን ያረጋግጣል።",
    uploadReceipt: "የክፍያ ደረሰኝ ይስቀሉ",
    chooseReceipt: "የደረሰኝ ፋይል ይምረጡ",
    receiptHint: "PNG, JPG ወይም PDF · ቢበዛ 5 MB",
    pendingNoticePrefix: "ጥያቄዎ",
    pendingWord: "Pending",
    pendingNoticeSuffix:
      "ሆኖ ይቆያል። ክፍያው እስኪረጋገጥ ድረስ የአሁኑ ምዝገባዎ አይቀየርም።",
    submittingRequest: "ጥያቄው እየተላከ ነው...",
    submitPaymentRequest: "የክፍያ ጥያቄ ላክ",
    requestsTitle: "የክፍያ ጥያቄዎች እና ድጋፍ",
    noRequestsTitle: "ገና የክፍያ ጥያቄዎች የሉም",
    noRequestsDesc:
      "ያቀረቧቸው ጥያቄዎች እና የግምገማ ውጤቶች እዚህ ይታያሉ።",
    paymentRequestFallback: "የክፍያ ጥያቄ",
    lifetimeDigitalContract: "የዕድሜ ልክ ዲጂታል ውል",
    version: "ስሪት",
    readTerms: "ሙሉ የውል ደንቦችን ያንብቡ",
    agreeContract:
      "የዕድሜ ልክ ዲጂታል ውሉን አንብቤ ተስማምቻለሁ፣ የዕድሜ ልክ መዳረሻ፣ ዝማኔዎች፣ የቴክኒክ ድጋፍ እና የማስተላለፍ ሁኔታዎችን ጨምሮ።",
    accepting: "በመቀበል ላይ...",
    acceptContract: "የዕድሜ ልክ ውል ተቀበል",
    acceptedWaiting: "ተቀባይነት አግኝቷል። የSuper Admin ማረጋገጫ በመጠባበቅ ላይ።",
    contractActive:
      "ውሉ ንቁ ነው — የዕድሜ ልክ መዳረሻ፣ ዝማኔዎች እና የቴክኒክ ድጋፍ ተካተዋል።",
    reason: "ምክንያት",
    receipt: "ደረሰኝ",
    cashVoucherRecorded: "የጥሬ ገንዘብ ቫውቸር ተመዝግቧል",
    chatWithPlatform: "ከPlatform ጋር ይወያዩ",
    supportChatTitle: "የPlatform ድጋፍ ውይይት",
    supportChatSub: "የክፍያ ጥያቄ ውይይት",
    closeChat: "ውይይቱን ዝጋ",
    loadingMessages: "መልዕክቶች እየተጫኑ ነው...",
    noMessages: "ገና መልዕክቶች የሉም። Platform Teamን ለማግኘት መልዕክት ይላኩ።",
    chatPlaceholder: "ለPlatform Support መልዕክት ይጻፉ...",
    send: "ላክ",
    renewalInfoTitle: "የደንበኝነት ምዝገባ እድሳት",
    renewalInfoDesc:
      "የትምህርት ቤት አስተዳደር ባህሪያትን መጠቀም ለመቀጠል የMaamulX School ERP ምዝገባዎን ንቁ ያድርጉ። ከላይ እቅድ ይምረጡ፣ ክፍያውን ያጠናቅቁ እና ማረጋገጫውን ከዚህ ገጽ ይከታተሉ።",
    statusLabels: {
      Active: "ንቁ",
      "Expiring Soon": "በቅርቡ የሚያበቃ",
      "Grace Period": "የእፎይታ ጊዜ",
      Restricted: "ተገድቧል",
      Lifetime: "የዕድሜ ልክ",
      Expired: "ጊዜው ያለፈበት",
      Pending: "በመጠባበቅ ላይ",
      Suspended: "የተቋረጠ",
      "Not Available": "አይገኝም",
    } as Record<string, string>,
  },
} as const;

/* =========================================================
   HELPERS
========================================================= */

const firstValue = (...values: any[]) =>
  values.find(
    (value) => value !== null && value !== undefined && value !== ""
  );

const formatDate = (value: any, lang: AppLang = "en") => {
  const fallback = COPY[lang].notAvailable;
  if (!value) return fallback;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return fallback;

  const locale = lang === "so" ? "so-SO" : lang === "am" ? "am-ET" : undefined;

  return date.toLocaleDateString(locale, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatMoney = (
  amount: any,
  currency = "ETB",
  lang: AppLang = "en"
): string => {
  if (amount === null || amount === undefined || amount === "") {
    return COPY[lang].notSpecified;
  }

  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount)) {
    return `${String(amount)} ${String(currency)}`;
  }

  return `${numericAmount.toLocaleString(undefined, {
    maximumFractionDigits: 2,
  })} ${String(currency)}`;
};

const getCountdown = (
  endDate: any,
  currentTime: number
): Countdown | null => {
  if (!endDate) return null;

  const targetTime = new Date(endDate).getTime();

  if (Number.isNaN(targetTime)) return null;

  const difference = targetTime - currentTime;
  const expired = difference <= 0;
  const totalSeconds = Math.max(0, Math.floor(difference / 1000));

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    expired,
  };
};

const getPaymentIcon = (method: SubscriptionRecord) => {
  const value = [
    method?.provider_name,
    method?.display_name,
    method?.method_type,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (value.includes("cash")) return Wallet;

  if (value.includes("ebirr") || value.includes("e-birr")) {
    return Smartphone;
  }

  if (value.includes("coop") || value.includes("kaafi")) {
    return Building2;
  }

  if (value.includes("cbe") || value.includes("commercial bank")) {
    return Landmark;
  }

  return CreditCard;
};

const isCashPaymentMethod = (method: SubscriptionRecord | null) => {
  if (!method) return false;

  const value = [
    method.method_type,
    method.display_name,
    method.provider_name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return value.includes("cash");
};

const isTrue = (value: any): boolean =>
  value === true || value === 1 || String(value).toLowerCase() === "true";

const getAccessStatus = (
  subscription: SubscriptionRecord | null,
  business: SubscriptionRecord | null,
  countdown: Countdown | null,
  access: SubscriptionRecord | null
) => {
  const rawStatus = String(
    firstValue(subscription?.status, business?.status, "unknown")
  ).toLowerCase();

  const accessStatus = String(access?.status ?? "").toLowerCase();
  const graceEnd = access?.grace_ends_at
    ? new Date(access.grace_ends_at).getTime()
    : Number.NaN;
  const graceWindowOpen =
    Number.isFinite(graceEnd) && graceEnd > Date.now();

  if (
    ["suspended", "cancelled", "canceled", "rejected"].includes(rawStatus)
  ) {
    return "Suspended";
  }

  if (
    isTrue(access?.lifetime) ||
    String(access?.subscription_type || "").toLowerCase() === "lifetime"
  ) {
    return "Lifetime";
  }

  // A newly approved subscription with a future end date overrides an old grace/restricted flag.
  const subscriptionIsActive = ["active", "approved", "trial", "trialing"].includes(rawStatus);
  const accessIsActive = isTrue(access?.active);
  const hasUnexpiredSubscription =
    Boolean(countdown && !countdown.expired) ||
    (!countdown && (subscriptionIsActive || accessIsActive));

  if (hasUnexpiredSubscription && (subscriptionIsActive || accessIsActive)) {
    if (countdown && countdown.days <= 7) return "Expiring Soon";
    return "Active";
  }

  if (isTrue(access?.restricted) || accessStatus === "restricted") {
    return "Restricted";
  }

  if (
    isTrue(access?.grace_period) ||
    accessStatus === "grace_period" ||
    graceWindowOpen
  ) {
    return "Grace Period";
  }

  if (["pending", "awaiting_payment"].includes(rawStatus)) {
    return "Pending";
  }

  if (countdown?.expired || rawStatus === "expired") {
    return "Expired";
  }

  if (countdown && !countdown.expired && countdown.days <= 7) {
    return "Expiring Soon";
  }

  if (["active", "approved", "trial", "trialing"].includes(rawStatus)) {
    return "Active";
  }

  return rawStatus === "unknown" ? "Not Available" : rawStatus;
};

const statusStyles: Record<string, string> = {
  Active:
    "bg-emerald-500/15 text-emerald-700 border-emerald-500/35 dark:text-emerald-300",

  "Expiring Soon":
    "bg-amber-100 text-amber-900 border-amber-400/70 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35",

  "Grace Period":
    "bg-amber-100 text-amber-950 border-amber-500/80 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/50",

  Restricted:
    "bg-rose-100 text-rose-900 border-rose-400/70 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35",

  Lifetime:
    "bg-violet-100 text-violet-900 border-violet-400/70 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/35",

  Expired:
    "bg-rose-100 text-rose-900 border-rose-400/70 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35",

  Pending:
    "bg-sky-100 text-sky-900 border-sky-400/70 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/35",

  Suspended:
    "bg-rose-100 text-rose-900 border-rose-400/70 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35",

  "Not Available":
    "bg-slate-200/80 text-slate-700 border-slate-400/50 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30",
};

/* =========================================================
   COMPONENT
========================================================= */

const SubscriptionPage: React.FC = () => {
  const profile = useAuthStore((state) => state.profile);
  const authUser = useAuthStore((state) => state.user);

  const { darkMode: ctxDarkMode, language } = useApp();
  const lang: AppLang = (language as AppLang) || "so";
  const t = COPY[lang] || COPY.so;

  const businessId = profile?.business_id;
  const currentUserId = authUser?.id || profile?.id || profile?.user_id;

  const darkMode =
    ctxDarkMode ??
    (typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"));

  const [online, setOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine
  );

  const [business, setBusiness] =
    useState<SubscriptionRecord | null>(null);

  const [subscriptions, setSubscriptions] = useState<
    SubscriptionRecord[]
  >([]);

  const [accessStatus, setAccessStatus] =
    useState<SubscriptionRecord | null>(null);

  const [cachedAt, setCachedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [now, setNow] = useState(Date.now());

  const notify = useCallback(
    (message: string, type: "success" | "error" | "info" = "info") => {
      setToast({ message, type });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /* PAYMENT WORKSPACE */

  const [paymentMethods, setPaymentMethods] = useState<
    SubscriptionRecord[]
  >([]);

  const [availablePlans, setAvailablePlans] = useState<
    SubscriptionRecord[]
  >([]);

  const [paymentRequests, setPaymentRequests] = useState<
    SubscriptionRecord[]
  >([]);

  const [lifetimeContracts, setLifetimeContracts] = useState<
    SubscriptionRecord[]
  >([]);

  const [acceptingContractId, setAcceptingContractId] =
    useState<string | null>(null);

  const [contractChecks, setContractChecks] = useState<
    Record<string, boolean>
  >({});

  const [paymentDataError, setPaymentDataError] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [selectedMethodId, setSelectedMethodId] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);

  /* PAYMENT CHAT */

  const [activeChatRequestId, setActiveChatRequestId] =
    useState<string | null>(null);

  const [chatMessages, setChatMessages] = useState<
    SubscriptionRecord[]
  >([]);

  const [chatDraft, setChatDraft] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);

  const cacheKey = `maamulx-subscription-cache-v1-${businessId || "no-business"}`;

  /* =========================================================
     CACHE
  ========================================================= */

  const readCache = useCallback((): CachedSubscriptionPayload | null => {
    try {
      const raw = localStorage.getItem(cacheKey);
      if (!raw) return null;
      return JSON.parse(raw) as CachedSubscriptionPayload;
    } catch {
      return null;
    }
  }, [cacheKey]);

  const writeCache = useCallback(
    (payload: Omit<CachedSubscriptionPayload, "cachedAt">) => {
      try {
        const stamped: CachedSubscriptionPayload = {
          ...payload,
          cachedAt: new Date().toISOString(),
        };
        localStorage.setItem(cacheKey, JSON.stringify(stamped));
        setCachedAt(stamped.cachedAt);
      } catch (err) {
        console.warn("Unable to cache subscription data:", err);
      }
    },
    [cacheKey]
  );

  const applyCache = useCallback((cached: CachedSubscriptionPayload) => {
    setBusiness(cached.business ?? null);
    setSubscriptions(cached.subscriptions ?? []);
    setAccessStatus(cached.accessStatus ?? null);
    setCachedAt(cached.cachedAt ?? null);
  }, []);

  /* =========================================================
     ONLINE / OFFLINE
  ========================================================= */

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  /* =========================================================
     LOAD SUBSCRIPTION
  ========================================================= */

  const loadSubscription = useCallback(
    async (isRefresh = false) => {
      if (!businessId) {
        setLoading(false);
        setError(t.noBusiness);
        return;
      }

      const cached = readCache();

      if (cached && !isRefresh) {
        applyCache(cached);
        setLoading(false);
      } else if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setOnline(false);
        if (cached) {
          applyCache(cached);
        } else {
          setError(t.offlineNoCache);
        }
        setLoading(false);
        setRefreshing(false);
        return;
      }

      try {
        const db = supabase as any;

        const [businessResult, subscriptionResult, accessResult] =
          await Promise.all([
            db.from("businesses").select("*").eq("id", businessId).maybeSingle(),
            db
              .from("subscriptions")
              .select("*")
              .eq("business_id", businessId)
              .order("created_at", { ascending: false })
              .limit(20),
            db.rpc("get_subscription_access_status", {
              p_business_id: businessId,
            }),
          ]);

        if (businessResult.error) throw businessResult.error;
        if (subscriptionResult.error) throw subscriptionResult.error;

        const nextBusiness = businessResult.data ?? null;
        const nextSubscriptions = subscriptionResult.data ?? [];

        if (accessResult.error) {
          console.warn(
            "Subscription access status could not be loaded:",
            accessResult.error
          );
        }

        const rawAccess = accessResult.data;
        const nextAccessStatus = Array.isArray(rawAccess)
          ? rawAccess[0] ?? null
          : rawAccess ?? null;

        setBusiness(nextBusiness);
        setSubscriptions(nextSubscriptions);
        setAccessStatus(nextAccessStatus);
        setOnline(true);

        writeCache({
          business: nextBusiness,
          subscriptions: nextSubscriptions,
          accessStatus: nextAccessStatus,
        });
      } catch (err: any) {
        console.error("Subscription loading error:", err);
        const fallback = cached || readCache();
        if (fallback) {
          applyCache(fallback);
          setError(t.syncFailedCache);
        } else {
          setError(err?.message || t.loadFailed);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [businessId, readCache, applyCache, writeCache, t]
  );

  useEffect(() => {
    void loadSubscription();
  }, [loadSubscription]);

  /* =========================================================
     PAYMENT WORKSPACE
  ========================================================= */

  const loadPaymentWorkspace = useCallback(async () => {
    if (!businessId) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) return;

    const db = supabase as any;

    try {
      const [methodsResult, plansResult, requestsResult, contractsResult] =
        await Promise.all([
          db
            .from("platform_payment_methods")
            .select("*")
            .eq("is_active", true)
            .order("sort_order", { ascending: true }),
          db
            .from("system_subscription_plans")
            .select("*")
            .eq("is_active", true)
            .eq("is_school_plan", true)
            .order("sort_order", { ascending: true }),
          db
            .from("subscription_payment_requests")
            .select("*")
            .eq("business_id", businessId)
            .order("created_at", { ascending: false })
            .limit(30),
          db
            .from("subscription_lifetime_contracts")
            .select(
              "id,business_id,payment_request_id,contract_reference,contract_version,contract_text,status,accepted_at,approved_at,plan_id,created_at"
            )
            .eq("business_id", businessId)
            .order("created_at", { ascending: false }),
        ]);

      if (methodsResult.error) throw methodsResult.error;
      if (plansResult.error) throw plansResult.error;
      if (requestsResult.error) throw requestsResult.error;
      if (contractsResult.error) throw contractsResult.error;

      const methods = methodsResult.data ?? [];
      const plans = plansResult.data ?? [];

      setPaymentMethods(methods);
      setAvailablePlans(plans);
      setPaymentRequests(requestsResult.data ?? []);
      setLifetimeContracts(contractsResult.data ?? []);
      setPaymentDataError("");

      setSelectedMethodId((current) => {
        const stillAvailable = methods.some(
          (method: SubscriptionRecord) => String(method.id) === String(current)
        );
        return stillAvailable ? current : methods[0]?.id ?? "";
      });

      setSelectedPlanId((current) => {
        const stillAvailable = plans.some(
          (plan: SubscriptionRecord) => String(plan.id) === String(current)
        );
        if (stillAvailable) return current;

        const currentMatch = plans.find(
          (plan: SubscriptionRecord) =>
            String(plan.plan_name).toLowerCase() ===
            String(business?.subscription_plan ?? "").toLowerCase()
        );
        return (currentMatch ?? plans[0])?.id ?? "";
      });
    } catch (err: any) {
      console.error("Payment workspace loading error:", err);
      setPaymentDataError(
        err?.message ||
          "Unable to load payment methods and subscription plans."
      );
    }
  }, [businessId, business?.subscription_plan]);

  useEffect(() => {
    if (online) {
      void loadPaymentWorkspace();
    }
  }, [online, loadPaymentWorkspace]);

  // Refresh after Super Admin approves a renewal, without requiring a manual page reload.
  useEffect(() => {
    if (!online) return;
    const refreshTimer = window.setInterval(() => {
      void loadSubscription(true);
      void loadPaymentWorkspace();
    }, 20000);
    return () => window.clearInterval(refreshTimer);
  }, [online, loadSubscription, loadPaymentWorkspace]);

  /* =========================================================
     CHAT
  ========================================================= */

  const loadChatMessages = useCallback(async (requestId: string) => {
    setChatLoading(true);
    try {
      const { data, error: chatError } = await (supabase as any)
        .from("subscription_payment_messages")
        .select("*")
        .eq("request_id", requestId)
        .order("created_at", { ascending: true });

      if (chatError) throw chatError;
      setChatMessages(data ?? []);
    } catch (err: any) {
      console.error("Payment chat loading error:", err);
      setPaymentDataError(err?.message || "Unable to load support messages.");
    } finally {
      setChatLoading(false);
    }
  }, []);

  /* =========================================================
     SUBMIT PAYMENT REQUEST
  ========================================================= */

  const submitPaymentRequest = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!businessId || !currentUserId) {
      notify(
        "Your account information is incomplete. Please sign in again."
      );
      return;
    }

    if (!navigator.onLine) {
      notify("You must be online to submit a payment request.");
      return;
    }

    const plan = availablePlans.find(
      (item) => String(item.id) === String(selectedPlanId)
    );
    const method = paymentMethods.find(
      (item) => String(item.id) === String(selectedMethodId)
    );

    if (!plan || !method) {
      notify("Please select a subscription plan and payment method.");
      return;
    }

    if (!paymentReference.trim()) {
      notify("Please enter your payment reference or voucher number.");
      return;
    }

    const isCash = isCashPaymentMethod(method);

    if (!isCash && !receiptFile) {
      notify(
        "Please attach your payment receipt for bank or digital payments."
      );
      return;
    }

    if (!isCash && receiptFile) {
      const allowedTypes = ["image/png", "image/jpeg", "application/pdf"];
      if (!allowedTypes.includes(receiptFile.type)) {
        notify("Receipt must be PNG, JPG, or PDF.");
        return;
      }
      if (receiptFile.size > 5 * 1024 * 1024) {
        notify("Receipt file must not exceed 5 MB.");
        return;
      }
    }

    setSubmittingPayment(true);
    let uploadedPath: string | null = null;

    try {
      if (!isCash && receiptFile) {
        const extension =
          receiptFile.name.split(".").pop()?.toLowerCase() || "file";
        uploadedPath = `${businessId}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 10)}.${extension}`;

        const { error: uploadError } = await (supabase as any).storage
          .from("subscription-receipts")
          .upload(uploadedPath, receiptFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: receiptFile.type,
          });

        if (uploadError) throw uploadError;
      }

      const methodSnapshot = {
        method_type: method.method_type,
        display_name: method.display_name,
        provider_name: method.provider_name,
        account_holder: method.account_holder,
        account_number: method.account_number,
        branch_name: method.branch_name,
        contact_phone: method.contact_phone,
        instructions: method.instructions,
      };

      const { error: insertError } = await (supabase as any)
        .from("subscription_payment_requests")
        .insert({
          business_id: businessId,
          plan_id: plan.id,
          requested_amount: plan.amount,
          currency: plan.currency || "ETB",
          billing_period: plan.billing_period || "monthly",
          bank_reference: paymentReference.trim(),
          receipt_path: uploadedPath,
          submitted_by: currentUserId,
          status: "pending",
          payment_method_id: method.id,
          payment_method_name: method.display_name,
          payment_method_details_snapshot: methodSnapshot,
        });

      if (insertError) throw insertError;

      setPaymentReference("");
      setReceiptFile(null);

      const fileInput = document.getElementById(
        "subscription-receipt-file"
      ) as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";

      notify(
        "Payment request submitted successfully. The Platform Team will review it.",
        "success"
      );

      await loadPaymentWorkspace();
    } catch (err: any) {
      console.error("Payment request submission error:", err);

      if (uploadedPath) {
        const { error: removeError } = await (supabase as any).storage
          .from("subscription-receipts")
          .remove([uploadedPath]);
        if (removeError) {
          console.error("Receipt cleanup failed:", removeError);
        }
      }

      notify(err?.message || "Unable to submit your payment request.", "error");
    } finally {
      setSubmittingPayment(false);
    }
  };

  /* =========================================================
     ACCEPT LIFETIME CONTRACT
  ========================================================= */

  const acceptLifetimeContract = async (contract: SubscriptionRecord) => {
    if (!contractChecks[contract.id]) {
      notify(
        "Please read the contract and confirm your acceptance first."
      );
      return;
    }

    if (!navigator.onLine) {
      notify("You must be online to accept the Lifetime Contract.");
      return;
    }

    setAcceptingContractId(contract.id);

    try {
      const { data, error: acceptError } = await (supabase as any).rpc(
        "accept_lifetime_contract",
        { p_contract_id: contract.id }
      );

      if (acceptError) throw acceptError;
      if (data?.success === false) {
        throw new Error(data?.message || "Contract acceptance failed.");
      }

      setContractChecks((current) => ({ ...current, [contract.id]: false }));
      notify(
        data?.message ||
          "Lifetime Contract accepted. It is now awaiting Platform approval.",
        "success"
      );

      await loadPaymentWorkspace();
      await loadSubscription(true);
    } catch (err: any) {
      notify(err?.message || "Unable to accept the Lifetime Contract.", "error");
    } finally {
      setAcceptingContractId(null);
    }
  };

  /* =========================================================
     SEND CHAT MESSAGE
  ========================================================= */

  const sendChatMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!activeChatRequestId || !currentUserId || !chatDraft.trim()) return;

    if (!navigator.onLine) {
      notify("You must be online to send a message.");
      return;
    }

    setSendingMessage(true);

    try {
      const { error: messageError } = await (supabase as any)
        .from("subscription_payment_messages")
        .insert({
          request_id: activeChatRequestId,
          sender_id: currentUserId,
          message: chatDraft.trim(),
        });

      if (messageError) throw messageError;
      setChatDraft("");
      await loadChatMessages(activeChatRequestId);
    } catch (err: any) {
      notify(err?.message || "Unable to send your message.", "error");
    } finally {
      setSendingMessage(false);
    }
  };

  /* =========================================================
     CLOCK
  ========================================================= */

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  /* =========================================================
     SUBSCRIPTION DATA
  ========================================================= */

  // Only an approved subscription may drive the active plan and countdown.
  // Reversed/rejected/pending history must never keep an old countdown visible.
  const currentSubscription =
    subscriptions.find(
      (subscription) =>
        String(subscription?.status ?? "").toLowerCase() === "approved"
    ) ?? null;

  const endDate = firstValue(
    currentSubscription?.end_date,
    currentSubscription?.trial_end_date,
    business?.subscription_expires_at
  );

  const startDate = firstValue(
    currentSubscription?.start_date,
    currentSubscription?.started_at,
    currentSubscription?.created_at
  );

  const countdown = useMemo(() => getCountdown(endDate, now), [endDate, now]);

  const currency = firstValue(
    currentSubscription?.currency,
    business?.currency,
    "ETB"
  );

  const planName = firstValue(
    currentSubscription?.plan_name,
    currentSubscription?.plan,
    currentSubscription?.subscription_plan,
    business?.subscription_plan,
    "Standard"
  );

  const planPrice = firstValue(
    currentSubscription?.price,
    currentSubscription?.amount,
    currentSubscription?.plan_price,
    business?.subscription_price
  );

  const billingCycle = firstValue(
    currentSubscription?.billing_cycle,
    currentSubscription?.billing_period,
    currentSubscription?.interval,
    t.notSpecified
  );

  const paymentStatus = firstValue(
    currentSubscription?.payment_status,
    currentSubscription?.status,
    t.notAvailable
  );

  const paymentMethod = firstValue(
    currentSubscription?.payment_method,
    currentSubscription?.method,
    t.notSpecified
  );

  const transactionId = firstValue(
    currentSubscription?.transaction_id,
    currentSubscription?.reference,
    currentSubscription?.payment_reference,
    t.notAvailable
  );

  const status = getAccessStatus(
    currentSubscription,
    business,
    countdown,
    accessStatus
  );

  const localizedStatus = t.statusLabels[status] ?? status;

  const isLifetime =
    status === "Lifetime" || String(billingCycle).toLowerCase() === "lifetime";

  const isTrial = Boolean(
    currentSubscription?.is_trial || currentSubscription?.trial_end_date
  );

  const graceEndDate = accessStatus?.grace_ends_at ?? null;

  const graceDaysRemaining = useMemo(() => {
    if (graceEndDate) {
      const end = new Date(graceEndDate).getTime();
      if (Number.isFinite(end)) {
        return Math.max(0, Math.ceil((end - now) / 86400000));
      }
    }
    const rpcDays = Number(accessStatus?.days_remaining ?? 0);
    return Number.isFinite(rpcDays) ? Math.max(0, rpcDays) : 0;
  }, [graceEndDate, accessStatus?.days_remaining, now]);

  const graceProgress = useMemo(() => {
    const totalGraceMs = 7 * 86400000;
    if (graceEndDate) {
      const end = new Date(graceEndDate).getTime();
      if (Number.isFinite(end)) {
        const remainingMs = Math.max(0, end - now);
        return Math.max(0, Math.min(100, (remainingMs / totalGraceMs) * 100));
      }
    }
    return Math.max(0, Math.min(100, (graceDaysRemaining / 7) * 100));
  }, [graceEndDate, graceDaysRemaining, now]);

  const remainingProgress = useMemo(() => {
    if (isLifetime || !startDate || !endDate) return 0;
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
    return Math.max(0, Math.min(100, ((end - now) / (end - start)) * 100));
  }, [startDate, endDate, now, isLifetime]);

  /* =========================================================
     THEME
  ========================================================= */

  const cardClass = `relative min-w-0 rounded-2xl sm:rounded-3xl border backdrop-blur-md transition-all duration-300 overflow-hidden ${
    darkMode
      ? "bg-[#111827]/90 border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,0.16)] text-[#F8FAFC]"
      : "bg-white/95 border-blue-200/80 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.12)] text-slate-900"
  }`;

  const labelClass =
    "text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400";

  const valueClass =
    "text-sm sm:text-base font-extrabold text-slate-900 dark:text-white break-words";

  const pageClass = `relative min-h-screen w-full overflow-x-clip font-sans transition-colors duration-300 ${
    darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
  }`;

  const skeletonBlock = darkMode ? "bg-slate-700/45" : "bg-slate-200/90";

  const renderAmbientBackground = () => (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {darkMode ? (
        <>
          <div
            className="absolute -bottom-48 -left-24 h-[420px] w-[420px] rounded-full opacity-35 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(59,130,246,0.85) 0%, rgba(29,78,216,0.35) 55%, transparent 75%)",
            }}
          />
          <div
            className="absolute -right-24 top-16 h-[340px] w-[340px] rounded-full opacity-30 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(14,165,233,0.75) 0%, rgba(99,102,241,0.2) 60%, transparent 75%)",
            }}
          />
        </>
      ) : (
        <>
          <div className="absolute -left-20 top-20 h-60 w-60 rounded-full bg-blue-100/80 blur-2xl" />
          <div className="absolute -right-20 top-28 h-56 w-56 rounded-full bg-sky-100/80 blur-2xl" />
        </>
      )}

      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(${
            darkMode ? "rgba(255,255,255,0.065)" : "rgba(15,23,42,0.04)"
          } 1.3px, transparent 1.3px)`,
          backgroundSize: "28px 28px",
        }}
      />
    </div>
  );

  const renderCountdownUnit = (value: number, label: string) => (
    <div
      className={`min-w-0 rounded-2xl border p-3 text-center sm:p-4 ${
        darkMode
          ? "border-blue-500/25 bg-[#0B1120]/90 shadow-[inset_0_0_16px_rgba(59,130,246,0.12)]"
          : "border-blue-200/80 bg-blue-50/70"
      }`}
    >
      <div className="text-2xl font-black tabular-nums text-sky-600 dark:text-sky-400 sm:text-3xl">
        {String(value).padStart(2, "0")}
      </div>

      <div className="mt-1 truncate text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-xs">
        {label}
      </div>
    </div>
  );

  /* =========================================================
     SKELETON LOADER
  ========================================================= */

  if (loading) {
    return (
      <div className={pageClass}>
        {renderAmbientBackground()}

        <div
          className={`relative z-10 mx-auto my-2 w-full max-w-[1500px] space-y-5 rounded-2xl border px-3 py-4 sm:my-3 sm:space-y-6 sm:rounded-3xl sm:px-6 sm:py-6 ${
            darkMode
              ? "border-blue-500/30 bg-[#0B1120]/90"
              : "border-blue-200 bg-white/90"
          }`}
        >
          <div className="flex flex-col justify-between gap-3 border-b border-slate-500/20 pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div
                className={`h-11 w-11 animate-pulse rounded-2xl sm:h-12 sm:w-12 ${skeletonBlock}`}
              />
              <div className="space-y-2">
                <div
                  className={`h-6 w-40 animate-pulse rounded-lg sm:h-7 sm:w-44 ${skeletonBlock}`}
                />
                <div
                  className={`h-4 w-56 animate-pulse rounded-lg sm:w-72 ${skeletonBlock}`}
                />
              </div>
            </div>
            <div
              className={`h-10 w-full animate-pulse rounded-xl sm:w-28 ${skeletonBlock}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
            <div className={`${cardClass} space-y-5 p-5 sm:p-6 xl:col-span-2`}>
              <div className={`h-10 w-44 animate-pulse rounded-xl ${skeletonBlock}`} />
              <div className={`h-2.5 w-full animate-pulse rounded-full ${skeletonBlock}`} />
            </div>

            <div className={`${cardClass} space-y-5 p-5 sm:p-6 xl:col-span-3`}>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className={`h-24 animate-pulse rounded-2xl ${skeletonBlock}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     ERROR
  ========================================================= */

  if (error && !business && subscriptions.length === 0) {
    return (
      <div className={pageClass}>
        {renderAmbientBackground()}

        <div className="relative z-10 mx-auto max-w-[1500px] px-3 py-5 sm:px-6">
          <div className={`${cardClass} p-6 sm:p-8`}>
            <div className="mx-auto max-w-lg text-center">
              <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-amber-500" />
              <h2 className="text-lg font-black">{t.couldNotLoadTitle}</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {error}
              </p>
              <button
                type="button"
                onClick={() => void loadSubscription(true)}
                disabled={refreshing}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500 disabled:opacity-60 sm:w-auto"
              >
                <RefreshCw
                  className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                />
                {t.tryAgain}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     MAIN UI
  ========================================================= */

  return (
     <div
      className={`relative min-h-screen w-full overflow-x-clip font-sans transition-colors duration-300 ${
        darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-[10000] flex justify-center px-3 sm:top-6">
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-2xl backdrop-blur-xl ${
              toast.type === "success"
                ? darkMode
                  ? "border-emerald-400/40 bg-[#052E24]/95 text-emerald-100 shadow-emerald-950/40"
                  : "border-emerald-300 bg-white/95 text-emerald-900 shadow-emerald-200/70"
                : toast.type === "error"
                  ? darkMode
                    ? "border-rose-400/40 bg-[#3B1018]/95 text-rose-100 shadow-rose-950/40"
                    : "border-rose-300 bg-white/95 text-rose-900 shadow-rose-200/70"
                  : darkMode
                    ? "border-sky-400/40 bg-[#0B2238]/95 text-sky-100 shadow-sky-950/40"
                    : "border-sky-300 bg-white/95 text-sky-900 shadow-sky-200/70"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            ) : toast.type === "error" ? (
              <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
            ) : (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            )}
            <p className="min-w-0 flex-1 break-words text-sm font-semibold leading-6">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close notification"
              className="rounded-lg p-1 opacity-70 transition hover:bg-black/10 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      {renderAmbientBackground()}
      {/* Additional decorative blue glow layers */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute animate-pulse rounded-full blur-[24px] filter"
              style={{
                bottom: "-720px",
                left: "-150px",
                width: "750px",
                height: "750px",
                background:
                  "radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)",
                boxShadow:
                  "inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)",
              }}
            />
            <div
              className="absolute right-[-100px] top-[20%] h-[400px] w-[400px] rounded-full opacity-40 blur-[40px] filter"
              style={{
                background:
                  "radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)",
                boxShadow: "0 0 100px rgba(59, 130, 246, 0.4)",
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute -left-[100px] top-[15%] h-[260px] w-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
            <div className="absolute -right-[80px] top-[18%] h-[220px] w-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${
              darkMode ? "0.22" : "0.08"
            }), transparent)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              darkMode
                ? "rgba(255, 255, 255, 0.07)"
                : "rgba(15, 23, 42, 0.035)"
            } 1.4px, transparent 1.4px)`,
            backgroundSize: "28px 28px",
          }}
        />

        <svg
          className="h-full w-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient
              id="waveRibbonGrad"
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#60A5FA" stopOpacity="1" />
              <stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur
                stdDeviation={darkMode ? "6" : "2"}
                result="blur"
              />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g
            filter="url(#glow)"
            style={{
              stroke: "url(#waveRibbonGrad)",
              strokeWidth: darkMode ? "2px" : "1.2px",
              fill: "none",
              opacity: darkMode ? 0.95 : 0.65,
            }}
          >
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path
              d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365"
              opacity="0.7"
            />
            <path
              d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350"
              opacity="0.4"
            />
          </g>
        </svg>
      </div>

            <div
        className={`relative z-10 mx-auto my-2 w-full max-w-[1500px] rounded-2xl sm:rounded-3xl border px-3 py-4 sm:px-6 sm:py-6 ${
       darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
        {/* HEADER */}

        <div className="mb-5 flex flex-col justify-between gap-3 border-b border-slate-500/20 pb-4 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border sm:h-12 sm:w-12 ${
                darkMode
                  ? "border-blue-400/25 bg-blue-500/15 text-blue-300"
                  : "border-blue-200 bg-blue-100 text-blue-700"
              }`}
            >
              <CreditCard className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-xl font-black tracking-tight sm:text-3xl">
                {t.pageTitle}
              </h1>
              <p className="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400 sm:text-sm">
                {t.pageSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              void loadSubscription(true);
              void loadPaymentWorkspace();
            }}
            disabled={refreshing}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 disabled:opacity-60 sm:w-fit sm:text-sm"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            {t.refresh}
          </button>
        </div>

        {/* OFFLINE BANNER */}

        {!online && (
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-500/60 bg-amber-50 p-3.5 text-xs font-semibold text-amber-950 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-300 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
            <div className="flex items-start gap-2.5 sm:items-center">
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
              <span>
                {t.offlineBannerPrefix}
                {cachedAt ? ` (${t.savedOn} ${formatDate(cachedAt, lang)})` : ""}.
              </span>
            </div>

            <button
              type="button"
              onClick={() => void loadSubscription(true)}
              className="w-full rounded-lg border border-amber-500/50 px-3 py-1.5 text-xs font-bold hover:bg-amber-500/15 sm:w-auto"
            >
              {t.retrySync}
            </button>
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-500/60 bg-amber-50 p-3.5 text-xs font-semibold text-amber-950 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-300 sm:items-center sm:text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
            <span>{error}</span>
          </div>
        )}

        {/* GRACE PERIOD */}

        {status === "Grace Period" && (
          <div
            className={`relative mb-5 overflow-hidden rounded-2xl border p-4 shadow-lg transition-all duration-300 sm:p-5 ${
              darkMode
                ? "border-amber-400/50 bg-gradient-to-br from-[#29200D] via-[#211B10] to-[#171A24] shadow-amber-950/30"
                : "border-amber-300 bg-gradient-to-br from-[#FFFBEB] via-[#FFF7E6] to-white shadow-amber-200/60"
            }`}
          >
            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-start">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  darkMode
                    ? "border-amber-400/30 bg-amber-400/15"
                    : "border-amber-300 bg-amber-100"
                }`}
              >
                <AlertTriangle
                  className={`h-5 w-5 ${
                    darkMode ? "text-amber-300" : "text-amber-700"
                  }`}
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3
                  className={`text-sm font-black sm:text-base ${
                    darkMode ? "text-amber-200" : "text-amber-950"
                  }`}
                >
                  {t.graceTitle}
                </h3>

                <p
                  className={`mt-1 text-xs leading-6 sm:text-sm ${
                    darkMode ? "text-amber-100/90" : "text-amber-900"
                  }`}
                >
                  {t.graceDesc}
                </p>

                <div
                  className={`mt-3 inline-flex max-w-full items-center rounded-xl border px-3 py-2 text-xs font-black tabular-nums sm:text-sm ${
                    darkMode
                      ? "border-amber-400/30 bg-amber-400/10 text-amber-200"
                      : "border-amber-300 bg-amber-100 text-amber-950"
                  }`}
                >
                  <span className="mr-2 shrink-0">⏳</span>
                  <span className="truncate">
                    {t.graceDaysLeft(graceDaysRemaining)}
                  </span>
                </div>

                <div className="mt-4">
                  <div
                    className={`mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold ${
                      darkMode ? "text-amber-200" : "text-amber-950"
                    }`}
                  >
                    <span>{t.graceProgressLabel}</span>
                    <span className="tabular-nums">
                      {Math.round(graceProgress)}% {t.remaining}
                    </span>
                  </div>

                  <div
                    className={`h-3 w-full overflow-hidden rounded-full border ${
                      darkMode
                        ? "border-amber-400/20 bg-[#0B1120]"
                        : "border-amber-300 bg-amber-200"
                    }`}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-400 transition-all duration-700 ease-out dark:from-amber-500 dark:via-yellow-400 dark:to-amber-300"
                      style={{
                        width: `${Math.min(100, Math.max(0, graceProgress))}%`,
                      }}
                    />
                  </div>
                </div>

                {graceEndDate && (
                  <div
                    className={`mt-3 flex flex-wrap items-center gap-2 border-t pt-3 text-xs font-bold ${
                      darkMode
                        ? "border-amber-400/20 text-amber-200"
                        : "border-amber-300/70 text-amber-950"
                    }`}
                  >
                    <CalendarDays className="h-4 w-4 shrink-0" />
                    <span>{t.graceEndsAt}:</span>
                    <span className="tabular-nums">
                      {formatDate(graceEndDate, lang)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* RESTRICTED */}

        {status === "Restricted" && (
          <div className="mb-5 rounded-2xl border border-rose-500/50 bg-rose-50 p-4 dark:border-rose-500/35 dark:bg-rose-500/10 sm:p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              <div>
                <h3 className="font-black text-rose-900 dark:text-rose-300">
                  {t.restrictedTitle}
                </h3>
                <p className="mt-1 text-xs leading-6 text-rose-800 dark:text-rose-200">
                  {t.restrictedDesc}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* LIFETIME */}

        {isLifetime && (
          <div className="mb-5 rounded-2xl border border-violet-500/40 bg-violet-50 p-4 dark:border-violet-500/30 dark:bg-violet-500/10">
            <div className="flex items-start gap-3 sm:items-center">
              <Crown className="mt-0.5 h-6 w-6 shrink-0 text-violet-600 dark:text-violet-400 sm:mt-0" />
              <div>
                <h3 className="font-black text-violet-900 dark:text-violet-300">
                  {t.lifetimeBannerTitle}
                </h3>
                <p className="mt-1 text-xs leading-5 text-violet-800 dark:text-violet-200">
                  {t.lifetimeBannerDesc}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* PLAN AND COUNTDOWN */}

        <div className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-5">
          <div className="relative overflow-hidden rounded-2xl border border-sky-400/35 bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 p-5 text-white shadow-[0_14px_35px_-10px_rgba(37,99,235,0.45)] sm:rounded-3xl sm:p-7 xl:col-span-2">
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                  {t.currentPlan}
                </span>
                <Crown className="h-6 w-6 text-amber-200" />
              </div>

              <p className="mt-5 text-xs text-sky-100 sm:mt-6 sm:text-sm">
                {t.yourPackage}
              </p>

              <h2 className="mt-1 break-words text-2xl font-black capitalize tracking-tight sm:text-4xl">
                {String(planName)}
              </h2>

              <div className="mt-4 flex flex-wrap items-end gap-2 sm:mt-5">
                <span className="text-2xl font-black tabular-nums sm:text-3xl">
                  {isLifetime
                    ? t.lifetime
                    : formatMoney(planPrice, currency, lang)}
                </span>

                {!isLifetime && (
                  <span className="pb-0.5 text-xs font-semibold text-sky-100 sm:pb-1 sm:text-sm">
                    / {String(billingCycle)}
                  </span>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 sm:mt-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
                  {status === "Active" || status === "Lifetime" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : status === "Expired" ||
                    status === "Suspended" ||
                    status === "Restricted" ? (
                    <XCircle className="h-3.5 w-3.5" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  )}
                  {localizedStatus}
                </span>

                {isTrial && (
                  <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
                    {t.trialBadge}
                  </span>
                )}
              </div>

              {!isLifetime && (
                <div className="mt-6 border-t border-white/20 pt-4 sm:mt-7">
                  <div className="flex items-center justify-between gap-3 text-xs font-semibold text-sky-100">
                    <span>{t.subscriptionPeriod}</span>
                    <span className="tabular-nums">
                      {Math.round(remainingProgress)}% {t.remaining}
                    </span>
                  </div>

                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-500"
                      style={{ width: `${remainingProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* COUNTDOWN */}

          <div className={`${cardClass} p-4 sm:p-7 xl:col-span-3`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Clock3 className="h-5 w-5 shrink-0 text-sky-500" />
                  <h2 className="text-base font-black sm:text-lg">
                    {t.countdownTitle}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                  {t.countdownDesc}
                </p>
              </div>
              <CalendarClock className="h-6 w-6 shrink-0 text-sky-500/80" />
            </div>

            {isLifetime ? (
              <div className="mt-6 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-5 text-center sm:mt-7 sm:p-6">
                <Crown className="mx-auto mb-2 h-9 w-9 text-violet-500" />
                <h3 className="font-black text-violet-700 dark:text-violet-300">
                  {t.lifetimeSubTitle}
                </h3>
                <p className="mt-1 text-sm text-violet-700/80 dark:text-violet-200">
                  {t.lifetimeSubDesc}
                </p>
              </div>
            ) : countdown ? (
              <>
                {countdown.expired ? (
                  <div className="mt-6 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-5 text-center sm:mt-7">
                    <XCircle className="mx-auto mb-2 h-8 w-8 text-rose-500" />
                    <h3 className="font-black text-rose-600 dark:text-rose-400">
                      {t.expiredTitle}
                    </h3>
                    <p className="mt-1 text-sm text-rose-600/90 dark:text-rose-300">
                      {t.expiredDesc}
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:grid-cols-4 sm:gap-4">
                    {renderCountdownUnit(countdown.days, t.days)}
                    {renderCountdownUnit(countdown.hours, t.hours)}
                    {renderCountdownUnit(countdown.minutes, t.minutes)}
                    {renderCountdownUnit(countdown.seconds, t.seconds)}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-500/15 pt-4 text-xs sm:mt-6 sm:text-sm">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    {t.expirationDate}
                  </span>
                  <span className="font-extrabold">
                    {formatDate(endDate, lang)}
                  </span>
                </div>
              </>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-400/40 p-6 text-center sm:mt-7 sm:p-7">
                <CalendarDays className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                <p className="text-sm font-bold">{t.expirationUnavailable}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t.noEndDate}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* SUBSCRIPTION DETAILS */}

        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-sky-500" />
            <h2 className="text-base font-black sm:text-lg">{t.detailsTitle}</h2>
          </div>

          <div
            className={`${cardClass} grid grid-cols-1 divide-y divide-slate-500/15 lg:grid-cols-2 lg:divide-x lg:divide-y-0`}
          >
            <div className="grid grid-cols-2 gap-4 p-4 sm:gap-5 sm:p-6">
              <div>
                <p className={labelClass}>{t.planName}</p>
                <p className={`${valueClass} mt-1 capitalize`}>
                  {String(planName)}
                </p>
              </div>
              <div>
                <p className={labelClass}>{t.billingPeriod}</p>
                <p className={`${valueClass} mt-1 capitalize`}>
                  {isLifetime ? t.lifetime : String(billingCycle)}
                </p>
              </div>
              <div>
                <p className={labelClass}>{t.startDate}</p>
                <p className={`${valueClass} mt-1`}>
                  {formatDate(startDate, lang)}
                </p>
              </div>
              <div>
                <p className={labelClass}>{t.endDate}</p>
                <p className={`${valueClass} mt-1`}>
                  {isLifetime ? t.noExpiration : formatDate(endDate, lang)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 sm:gap-5 sm:p-6">
              <div>
                <p className={labelClass}>{t.paymentStatus}</p>
                <p className={`${valueClass} mt-1 capitalize`}>
                  {String(paymentStatus).replace(/_/g, " ")}
                </p>
              </div>
              <div>
                <p className={labelClass}>{t.paymentMethod}</p>
                <p className={`${valueClass} mt-1 capitalize`}>
                  {String(paymentMethod)}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className={labelClass}>{t.transactionRef}</p>
                <p className={`${valueClass} mt-1 font-mono text-xs sm:text-sm`}>
                  {String(transactionId)}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className={labelClass}>{t.subscriptionType}</p>
                <p className={`${valueClass} mt-1`}>
                  {isLifetime
                    ? t.lifetimeContract
                    : isTrial
                      ? t.freeTrial
                      : t.paidSubscription}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SUBSCRIPTION HISTORY */}

        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <Receipt className="h-5 w-5 text-sky-500" />
            <h2 className="text-base font-black sm:text-lg">{t.historyTitle}</h2>
          </div>

          <div className={`${cardClass} !p-0`}>
            {subscriptions.length > 0 ? (
              <>
                {/* Mobile Card View */}
                <div className="divide-y divide-slate-500/15 md:hidden">
                  {subscriptions.map((item, index) => {
                    const itemStatus = String(
                      firstValue(item.status, "Unknown")
                    );
                    const normalizedStatus =
                      itemStatus.charAt(0).toUpperCase() +
                      itemStatus.slice(1).toLowerCase();

                    return (
                      <div key={item.id ?? index} className="space-y-2.5 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-black capitalize">
                              {firstValue(
                                item.plan_name,
                                item.plan,
                                item.subscription_plan,
                                "Standard"
                              )}
                            </p>
                            <p className="text-sm font-bold tabular-nums text-sky-600 dark:text-sky-400">
                              {formatMoney(
                                firstValue(item.price, item.amount),
                                firstValue(item.currency, currency),
                                lang
                              )}
                            </p>
                          </div>

                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold capitalize ${
                              statusStyles[normalizedStatus] ??
                              "border-slate-400/30 bg-slate-500/10 text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {t.statusLabels[normalizedStatus] ??
                              itemStatus.replace(/_/g, " ")}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <div>
                            <span className="block font-semibold">{t.startCol}:</span>
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {formatDate(
                                firstValue(item.start_date, item.created_at),
                                lang
                              )}
                            </span>
                          </div>
                          <div>
                            <span className="block font-semibold">{t.endCol}:</span>
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {formatDate(
                                firstValue(item.end_date, item.trial_end_date),
                                lang
                              )}
                            </span>
                          </div>
                        </div>

                        <p className="break-all font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {t.refCol}:{" "}
                          {firstValue(
                            item.transaction_id,
                            item.reference,
                            item.payment_reference,
                            "—"
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table View */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[700px] text-left text-sm">
                    <thead
                      className={`text-[11px] uppercase tracking-wider ${
                        darkMode
                          ? "bg-slate-950/70 text-slate-400"
                          : "bg-slate-100/90 text-slate-600"
                      }`}
                    >
                      <tr>
                        <th className="px-5 py-4 font-extrabold">{t.planCol}</th>
                        <th className="px-5 py-4 font-extrabold">{t.amountCol}</th>
                        <th className="px-5 py-4 font-extrabold">{t.startCol}</th>
                        <th className="px-5 py-4 font-extrabold">{t.endCol}</th>
                        <th className="px-5 py-4 font-extrabold">{t.statusCol}</th>
                        <th className="px-5 py-4 font-extrabold">{t.refCol}</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-500/15">
                      {subscriptions.map((item, index) => {
                        const itemStatus = String(
                          firstValue(item.status, "Unknown")
                        );
                        const normalizedStatus =
                          itemStatus.charAt(0).toUpperCase() +
                          itemStatus.slice(1).toLowerCase();

                        return (
                          <tr
                            key={item.id ?? index}
                            className="transition hover:bg-blue-500/5"
                          >
                            <td className="px-5 py-4 font-bold capitalize">
                              {firstValue(
                                item.plan_name,
                                item.plan,
                                item.subscription_plan,
                                "Standard"
                              )}
                            </td>
                            <td className="px-5 py-4 font-semibold tabular-nums">
                              {formatMoney(
                                firstValue(item.price, item.amount),
                                firstValue(item.currency, currency),
                                lang
                              )}
                            </td>
                            <td className="px-5 py-4">
                              {formatDate(
                                firstValue(item.start_date, item.created_at),
                                lang
                              )}
                            </td>
                            <td className="px-5 py-4">
                              {formatDate(
                                firstValue(item.end_date, item.trial_end_date),
                                lang
                              )}
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold capitalize ${
                                  statusStyles[normalizedStatus] ??
                                  "border-slate-400/30 bg-slate-500/10 text-slate-600 dark:text-slate-300"
                                }`}
                              >
                                {t.statusLabels[normalizedStatus] ??
                                  itemStatus.replace(/_/g, " ")}
                              </span>
                            </td>
                            <td className="px-5 py-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                              {firstValue(
                                item.transaction_id,
                                item.reference,
                                item.payment_reference,
                                "—"
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="px-5 py-10 text-center">
                <Wallet className="mx-auto mb-3 h-9 w-9 text-slate-400" />
                <h3 className="font-bold">{t.noHistoryTitle}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {t.noHistoryDesc}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* RENEW OR UPGRADE */}

        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-sky-500" />
            <h2 className="text-base font-black sm:text-lg">{t.renewTitle}</h2>
          </div>

          <div className={`${cardClass} p-4 sm:p-6`}>
            {paymentDataError && (
              <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300 sm:text-sm">
                <AlertTriangle className="mr-2 inline h-4 w-4" />
                {paymentDataError}
              </div>
            )}

            {availablePlans.length === 0 || paymentMethods.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-400/40 p-6 text-center">
                <Wallet className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                <p className="font-bold">{t.noPaymentOptionsTitle}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t.noPaymentOptionsDesc}
                </p>
                <button
                  type="button"
                  onClick={() => void loadPaymentWorkspace()}
                  disabled={!online}
                  className="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {t.reloadPaymentOptions}
                </button>
              </div>
            ) : (
              <form
                onSubmit={submitPaymentRequest}
                className="grid grid-cols-1 gap-5 xl:grid-cols-2"
              >
                <div className="min-w-0 space-y-4">
                  <div>
                    <label className={labelClass}>{t.choosePlan}</label>
                    <select
                      value={selectedPlanId}
                      onChange={(event) => setSelectedPlanId(event.target.value)}
                      required
                      className={`mt-2 w-full rounded-xl border px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 ${
                        darkMode
                          ? "border-slate-700 bg-[#0B1120] text-white"
                          : "border-slate-200 bg-white text-slate-900"
                      }`}
                    >
                      {availablePlans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                          {plan.plan_name} —{" "}
                          {formatMoney(
                            plan.amount,
                            plan.currency || "ETB",
                            lang
                          )}{" "}
                          / {plan.billing_period || "monthly"}
                        </option>
                      ))}
                    </select>
                  </div>

                  {(() => {
                    const chosenPlan = availablePlans.find(
                      (plan) => String(plan.id) === String(selectedPlanId)
                    );
                    if (!chosenPlan) return null;

                    return (
                      <div
                        className={`rounded-2xl border p-4 ${
                          darkMode
                            ? "border-blue-500/25 bg-blue-500/10"
                            : "border-blue-200 bg-blue-50/70"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className={labelClass}>{t.amountToPay}</p>
                            <p className="mt-1 text-xl font-black text-blue-600 dark:text-blue-300 sm:text-2xl">
                              {formatMoney(
                                chosenPlan.amount,
                                chosenPlan.currency || "ETB",
                                lang
                              )}
                            </p>
                          </div>
                          <Crown className="h-7 w-7 shrink-0 text-amber-500" />
                        </div>

                        {chosenPlan.description && (
                          <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                            {chosenPlan.description}
                          </p>
                        )}
                      </div>
                    );
                  })()}

                  <div>
                    <label className={labelClass}>{t.paymentMethodLabel}</label>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {paymentMethods.map((method) => {
                        const Icon = getPaymentIcon(method);
                        const selected =
                          String(selectedMethodId) === String(method.id);

                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setSelectedMethodId(method.id)}
                            className={`rounded-xl border p-3 text-left transition ${
                              selected
                                ? "border-blue-500 bg-blue-500/10 ring-2 ring-blue-500/20"
                                : darkMode
                                  ? "border-slate-700 bg-slate-900/50 hover:border-blue-400/50"
                                  : "border-slate-200 bg-white hover:border-blue-300"
                            }`}
                          >
                            <span className="flex items-center gap-2 text-sm font-bold">
                              <Icon className="h-5 w-5 shrink-0 text-blue-500" />
                              <span className="truncate">
                                {method.display_name}
                              </span>
                            </span>

                            {method.provider_name && (
                              <span className="mt-1 block truncate text-xs text-slate-500 dark:text-slate-400">
                                {method.provider_name}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {(() => {
                    const method = paymentMethods.find(
                      (item) => String(item.id) === String(selectedMethodId)
                    );
                    if (!method) return null;
                    const isCash = isCashPaymentMethod(method);

                    return (
                      <div
                        className={`rounded-2xl border p-4 text-sm ${
                          darkMode
                            ? "border-slate-700 bg-slate-900/60"
                            : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        <p className="mb-2 font-black">
                          {t.paymentInstructions}
                        </p>

                        <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                          {isCash ? (
                            <>
                              {method.account_holder && (
                                <p className="break-words">
                                  <strong>{t.cashReceivedBy}:</strong>{" "}
                                  {method.account_holder}
                                </p>
                              )}
                              {method.branch_name && (
                                <p className="break-words">
                                  <strong>{t.cashLocation}:</strong>{" "}
                                  {method.branch_name}
                                </p>
                              )}
                              {method.contact_phone && (
                                <p className="break-words">
                                  <strong>{t.contact}:</strong>{" "}
                                  {method.contact_phone}
                                </p>
                              )}
                            </>
                          ) : (
                            <>
                              {method.account_holder && (
                                <p className="break-words">
                                  <strong>{t.accountHolder}:</strong>{" "}
                                  {method.account_holder}
                                </p>
                              )}
                              {method.account_number && (
                                <p className="break-all">
                                  <strong>{t.accountOrPhone}:</strong>{" "}
                                  {method.account_number}
                                </p>
                              )}
                              {method.branch_name && (
                                <p className="break-words">
                                  <strong>{t.branch}:</strong>{" "}
                                  {method.branch_name}
                                </p>
                              )}
                              {method.contact_phone && (
                                <p className="break-words">
                                  <strong>{t.contact}:</strong>{" "}
                                  {method.contact_phone}
                                </p>
                              )}
                            </>
                          )}

                          {method.instructions && (
                            <p className="whitespace-pre-wrap break-words pt-1">
                              {method.instructions}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="min-w-0 space-y-4">
                  <div>
                    <label className={labelClass}>{t.refLabel}</label>
                    <input
                      value={paymentReference}
                      onChange={(event) =>
                        setPaymentReference(event.target.value)
                      }
                      required
                      maxLength={120}
                      placeholder={t.refPlaceholder}
                      className={`mt-2 w-full rounded-xl border px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 ${
                        darkMode
                          ? "border-slate-700 bg-[#0B1120] text-white placeholder:text-slate-500"
                          : "border-slate-200 bg-white text-slate-900"
                      }`}
                    />
                  </div>

                  {(() => {
                    const method = paymentMethods.find(
                      (item) => String(item.id) === String(selectedMethodId)
                    );
                    const isCash = isCashPaymentMethod(method ?? null);

                    return isCash ? (
                      <div
                        className={`rounded-xl border p-4 text-sm ${
                          darkMode
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        <p className="font-black">{t.cashNoUploadTitle}</p>
                        <p className="mt-1 text-xs leading-5">
                          {t.cashNoUploadDesc}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <label className={labelClass}>
                          {t.uploadReceipt}{" "}
                          <span className="text-rose-500">*</span>
                        </label>

                        <label
                          htmlFor="subscription-receipt-file"
                          className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition sm:p-6 ${
                            darkMode
                              ? "border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10"
                              : "border-blue-200 bg-blue-50/50 hover:bg-blue-50"
                          }`}
                        >
                          {receiptFile ? (
                            <FileText className="mb-2 h-8 w-8 text-blue-500" />
                          ) : (
                            <Upload className="mb-2 h-8 w-8 text-blue-500" />
                          )}

                          <span className="break-all text-sm font-bold">
                            {receiptFile ? receiptFile.name : t.chooseReceipt}
                          </span>

                          <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {t.receiptHint}
                          </span>

                          <input
                            id="subscription-receipt-file"
                            type="file"
                            accept="image/png,image/jpeg,application/pdf"
                            className="hidden"
                            onChange={(event) =>
                              setReceiptFile(event.target.files?.[0] ?? null)
                            }
                          />
                        </label>
                      </div>
                    );
                  })()}

                  <div
                    className={`rounded-xl p-3 text-xs leading-5 ${
                      darkMode
                        ? "bg-slate-900/70 text-slate-400"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {t.pendingNoticePrefix} <strong>{t.pendingWord}</strong>{" "}
                    {t.pendingNoticeSuffix}
                  </div>

                  <button
                    type="submit"
                    disabled={
                      submittingPayment ||
                      !online ||
                      !selectedPlanId ||
                      !selectedMethodId
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submittingPayment ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    {submittingPayment
                      ? t.submittingRequest
                      : t.submitPaymentRequest}
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* PAYMENT REQUEST TRACKING */}

        <section className="mb-6">
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
            <div className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-sky-500" />
              <h2 className="text-base font-black sm:text-lg">
                {t.requestsTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => void loadPaymentWorkspace()}
              disabled={!online}
              className="w-fit rounded-lg border border-blue-500/25 px-3 py-2 text-xs font-bold text-blue-600 hover:bg-blue-500/10 disabled:opacity-50 dark:text-blue-300"
            >
              {t.refresh}
            </button>
          </div>

          <div className={`${cardClass} p-3.5 sm:p-5`}>
            {paymentRequests.length === 0 ? (
              <div className="py-6 text-center">
                <Receipt className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                <p className="font-bold">{t.noRequestsTitle}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t.noRequestsDesc}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {paymentRequests.map((request) => {
                  const requestStatus = String(
                    request.status || "pending"
                  ).toLowerCase();

                  const requestBadge =
                    requestStatus === "approved"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                      : requestStatus === "rejected"
                        ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                        : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";

                  const contract = lifetimeContracts.find(
                    (item) =>
                      String(item.payment_request_id) === String(request.id)
                  );

                  return (
                    <div
                      key={request.id}
                      className={`rounded-2xl border p-4 ${
                        darkMode
                          ? "border-slate-700 bg-slate-900/45"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-black">
                              {request.payment_method_name ||
                                t.paymentRequestFallback}
                            </p>
                            <span
                              className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase ${requestBadge}`}
                            >
                              {requestStatus}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {formatMoney(
                              request.requested_amount,
                              request.currency || "ETB",
                              lang
                            )}{" "}
                            · {request.billing_period || "monthly"} ·{" "}
                            {formatDate(request.created_at, lang)}
                          </p>

                          <p className="mt-1 break-all font-mono text-xs text-slate-500 dark:text-slate-400">
                            {t.refCol}: {request.bank_reference || "—"}
                          </p>

                          {contract && (
                            <div
                              className={`mt-3 rounded-xl border p-3 ${
                                darkMode
                                  ? "border-blue-500/25 bg-blue-500/5"
                                  : "border-blue-200 bg-blue-50/60"
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-black">
                                  {t.lifetimeDigitalContract}
                                </p>
                                <span className="rounded-full bg-blue-500/10 px-2 py-1 text-[10px] font-black uppercase text-blue-600 dark:text-blue-300">
                                  {String(
                                    contract.status || "pending_acceptance"
                                  ).replace(/_/g, " ")}
                                </span>
                              </div>

                              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                {contract.contract_reference} · {t.version}{" "}
                                {contract.contract_version}
                              </p>

                              <details className="mt-2">
                                <summary className="cursor-pointer text-xs font-bold text-blue-600 dark:text-blue-300">
                                  {t.readTerms}
                                </summary>
                                <div className="mt-2 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg bg-black/5 p-3 text-xs leading-5 dark:bg-black/20">
                                  {contract.contract_text}
                                </div>
                              </details>

                              {String(contract.status).toLowerCase() ===
                                "pending_acceptance" &&
                                requestStatus === "pending" && (
                                  <div className="mt-3 space-y-2">
                                    <label className="flex items-start gap-2 text-xs leading-5">
                                      <input
                                        type="checkbox"
                                        className="mt-1 shrink-0"
                                        checked={!!contractChecks[contract.id]}
                                        onChange={(event) =>
                                          setContractChecks((current) => ({
                                            ...current,
                                            [contract.id]: event.target.checked,
                                          }))
                                        }
                                      />
                                      <span>{t.agreeContract}</span>
                                    </label>

                                    <button
                                      type="button"
                                      disabled={
                                        !contractChecks[contract.id] ||
                                        acceptingContractId === contract.id ||
                                        !online
                                      }
                                      onClick={() =>
                                        void acceptLifetimeContract(contract)
                                      }
                                      className="w-full rounded-lg bg-blue-600 px-3 py-2 text-xs font-black text-white disabled:opacity-50 sm:w-auto"
                                    >
                                      {acceptingContractId === contract.id
                                        ? t.accepting
                                        : t.acceptContract}
                                    </button>
                                  </div>
                                )}

                              {String(contract.status).toLowerCase() ===
                                "accepted" && (
                                <p className="mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                                  {t.acceptedWaiting}
                                </p>
                              )}

                              {String(contract.status).toLowerCase() ===
                                "active" && (
                                <p className="mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                                  {t.contractActive}
                                </p>
                              )}
                            </div>
                          )}

                          {request.rejection_reason && (
                            <p className="mt-2 rounded-lg bg-rose-500/10 p-2 text-xs text-rose-600 dark:text-rose-300">
                              <strong>{t.reason}:</strong>{" "}
                              {request.rejection_reason}
                            </p>
                          )}
                        </div>

                        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
                          {request.receipt_path ? (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const { data, error: urlError } =
                                    await (supabase as any).storage
                                      .from("subscription-receipts")
                                      .createSignedUrl(request.receipt_path, 60);

                                  if (urlError) throw urlError;
                                  if (data?.signedUrl) {
                                    window.open(
                                      data.signedUrl,
                                      "_blank",
                                      "noopener,noreferrer"
                                    );
                                  }
                                } catch (err: any) {
                                  notify(
                                    err?.message || "Unable to open receipt.",
                                    "error"
                                  );
                                }
                              }}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-blue-500/30 px-3 py-2 text-xs font-bold text-blue-600 hover:bg-blue-500/10 dark:text-blue-300"
                            >
                              <Paperclip className="h-3.5 w-3.5" />
                              {t.receipt}
                            </button>
                          ) : (
                            <span className="inline-flex items-center justify-center rounded-lg border border-emerald-500/25 px-3 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                              {t.cashVoucherRecorded}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setActiveChatRequestId(request.id);
                              void loadChatMessages(request.id);
                            }}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-500"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            {t.chatWithPlatform}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* PAYMENT CHAT */}

        {activeChatRequestId && (
          <section className="mb-6">
            <div className={`${cardClass} overflow-hidden`}>
              <div className="flex items-center justify-between border-b border-slate-500/15 p-3.5 sm:p-4">
                <div className="flex min-w-0 items-center gap-2">
                  <MessageCircle className="h-5 w-5 shrink-0 text-blue-500" />
                  <div className="min-w-0">
                    <h3 className="truncate font-black">
                      {t.supportChatTitle}
                    </h3>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {t.supportChatSub}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveChatRequestId(null);
                    setChatMessages([]);
                    setChatDraft("");
                  }}
                  className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-500/10"
                  aria-label={t.closeChat}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-80 space-y-3 overflow-y-auto p-3.5 sm:p-4">
                {chatLoading ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    {t.loadingMessages}
                  </p>
                ) : chatMessages.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    {t.noMessages}
                  </p>
                ) : (
                  chatMessages.map((message) => {
                    const isMine =
                      String(message.sender_id) === String(currentUserId);

                    return (
                      <div
                        key={message.id}
                        className={`flex ${
                          isMine ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-3 py-2 sm:max-w-[75%] ${
                            isMine
                              ? "bg-blue-600 text-white"
                              : darkMode
                                ? "bg-slate-800 text-slate-100"
                                : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm">
                            {message.message}
                          </p>
                          <p
                            className={`mt-1 text-[10px] ${
                              isMine
                                ? "text-blue-100"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {formatDate(message.created_at, lang)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={sendChatMessage}
                className="flex gap-2 border-t border-slate-500/15 p-3"
              >
                <input
                  value={chatDraft}
                  onChange={(event) => setChatDraft(event.target.value)}
                  maxLength={2000}
                  placeholder={t.chatPlaceholder}
                  className={`min-w-0 flex-1 rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 ${
                    darkMode
                      ? "border-slate-700 bg-[#0B1120] text-white"
                      : "border-slate-200 bg-white text-slate-900"
                  }`}
                />

                <button
                  type="submit"
                  disabled={sendingMessage || !chatDraft.trim() || !online}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                >
                  {sendingMessage ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">{t.send}</span>
                </button>
              </form>
            </div>
          </section>
        )}

        {/* RENEWAL INFORMATION */}

        <div
          className={`mt-6 rounded-2xl border p-4 sm:rounded-3xl sm:p-5 ${
            darkMode
              ? "border-blue-500/25 bg-blue-500/10"
              : "border-blue-200 bg-blue-50/80"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                darkMode
                  ? "bg-blue-500/20 text-blue-300"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              <ArrowUpRight className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h3 className="font-black">{t.renewalInfoTitle}</h3>
              <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-300 sm:text-sm">
                {t.renewalInfoDesc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPage;