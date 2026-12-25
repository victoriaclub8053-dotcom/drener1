import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Copy,
  Headphones,
  Info,
  Link2,
  Monitor,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
  Zap,
} from "lucide-react";

const WALLETS_CONFIG = {
  BEP20: {
    short: "BEP20",
    depositAddress: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    placeholder: "Enter Flash address (0x...)",
    rate: 100,
  },
  TRC20: {
    short: "TRC20",
    depositAddress: "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf",
    placeholder: "Enter Flash address (T...)",
    rate: 100,
  },
};

const WC_ICON = "https://avatars.githubusercontent.com/u/37784886?s=128&v=4";

const REAL_WALLETS = [
  {
    name: "Trust Wallet",
    short: "Trust Wa..",
    icon: "https://avatars.githubusercontent.com/u/32179889?s=128&v=4",
    fallback: "TW",
    color: "#0500FF",
    deeplink: "trust://open_url?coin_id=20000714&url=",
  },
  {
    name: "MetaMask",
    short: "MetaMask",
    icon: "https://avatars.githubusercontent.com/u/11744586?s=128&v=4",
    fallback: "MM",
    color: "#F6851B",
    deeplink: "metamask",
  },
  {
    name: "OKX Wallet",
    short: "OKX Wall..",
    icon: "https://www.okx.com/cdn/assets/imgs/221/C8C4C5B4D2584D15.png",
    fallback: "OKX",
    color: "#111111",
    deeplink: "okx://wallet/dapp/details?dappUrl=",
  },
  {
    name: "TokenPocket",
    short: "TokenPoc..",
    icon: "https://avatars.githubusercontent.com/u/39321580?s=128&v=4",
    fallback: "TP",
    color: "#2980FE",
    deeplink: "tpoutside://pull.activity?param=",
  },
  {
    name: "Binance Web3",
    short: "Binance",
    icon: "https://avatars.githubusercontent.com/u/35609193?s=128&v=4",
    fallback: "BN",
    color: "#F0B90B",
    deeplink: "bnc://app.binance.com/cedefi/",
  },
  {
    name: "Coinbase",
    short: "Coinbase",
    icon: "https://avatars.githubusercontent.com/u/1885080?s=128&v=4",
    fallback: "CB",
    color: "#0052FF",
    deeplink: "cbwallet://dapp?url=",
  },
  {
    name: "Phantom",
    short: "Phantom",
    icon: "https://avatars.githubusercontent.com/u/78782331?s=128&v=4",
    fallback: "PH",
    color: "#AB9FF2",
    deeplink: "phantom://browse/",
  },
  {
    name: "Rainbow",
    short: "Rainbow",
    icon: "https://avatars.githubusercontent.com/u/48327834?s=128&v=4",
    fallback: "RB",
    color: "#001E59",
    deeplink: "rainbow://",
  },
  {
    name: "SafePal",
    short: "SafePal",
    icon: "https://avatars.githubusercontent.com/u/46995136?s=128&v=4",
    fallback: "SP",
    color: "#4A21EF",
    deeplink: "safepalwallet://",
  },
  {
    name: "Bitget Wallet",
    short: "Bitget",
    icon: "https://avatars.githubusercontent.com/u/74880225?s=128&v=4",
    fallback: "BG",
    color: "#00F0FF",
    deeplink: "bitkeep://bkconnect?action=dapp&url=",
  },
  {
    name: "Zerion",
    short: "Zerion",
    icon: "https://avatars.githubusercontent.com/u/44500547?s=128&v=4",
    fallback: "ZR",
    color: "#2962EF",
    deeplink: "zerion://",
  },
  {
    name: "TronLink",
    short: "TronLink",
    icon: "https://avatars.githubusercontent.com/u/44187990?s=128&v=4",
    fallback: "TL",
    color: "#2F3A56",
    deeplink: "tronlinkoutside://pull.activity?param=",
  },
];

function WalletIcon({ wallet }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className="relative w-[52px] h-[52px] rounded-[16px] overflow-hidden shadow-lg group-hover:scale-105 transition border border-white/15 flex items-center justify-center font-extrabold text-sm text-white"
      style={{ backgroundColor: wallet.color }}
    >
      {!imgFailed ? (
        <img
          src={wallet.icon}
          alt={wallet.name}
          className="w-full h-full object-cover bg-white"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span>{wallet.fallback}</span>
      )}
    </div>
  );
}

export default function App() {
  const [currentNetwork, setCurrentNetwork] = useState("BEP20");
  const [receivingAddress, setReceivingAddress] = useState("");
  const [amount, setAmount] = useState("1.00");
  const [errorMsg, setErrorMsg] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("qr");
  const [qrNonce, setQrNonce] = useState(0);
  const [walletAddress, setWalletAddress] = useState("");
  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg) => {
    setToastMsg(msg);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToastMsg(""), 2500);
  };

  const net = WALLETS_CONFIG[currentNetwork];
  const numericAmount = parseFloat(amount);
  const isValidAmount = !Number.isNaN(numericAmount) && numericAmount >= 1;
  const outputValue = isValidAmount ? numericAmount * net.rate : 0;

  const qrUrl = useMemo(() => {
    const data = `${net.depositAddress}?t=${qrNonce}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&ecc=H&margin=0&data=${encodeURIComponent(data)}`;
  }, [net.depositAddress, qrNonce]);

  const openModal = (tab = "qr") => {
    setActiveTab(tab);
    setQrNonce((n) => n + 1);
    setModalOpen(true);
  };

  const finishConnection = (walletName, addr) => {
    setWalletAddress(addr);
    if (!receivingAddress.trim()) {
      setReceivingAddress(addr);
    }
    setModalOpen(false);
    showToast(`${walletName} connected!`);
  };

  const handleWalletClick = async (wallet) => {
    if (
      currentNetwork === "TRC20" &&
      typeof window.tronWeb !== "undefined" &&
      window.tronWeb?.defaultAddress?.base58
    ) {
      finishConnection(wallet.name, window.tronWeb.defaultAddress.base58);
      return;
    }

    if (typeof window.ethereum !== "undefined") {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        if (accounts && accounts.length > 0) {
          finishConnection(wallet.name, accounts[0]);
          return;
        }
      } catch {
        showToast("Connection cancelled in wallet");
        return;
      }
    }

    const currentUrl = encodeURIComponent(window.location.href);
    if (wallet.deeplink === "metamask") {
      window.open(
        `https://metamask.app.link/dapp/${window.location.host}${window.location.pathname}`,
        "_blank",
        "noopener,noreferrer"
      );
    } else if (wallet.deeplink) {
      window.location.href = `${wallet.deeplink}${currentUrl}`;
    }
    showToast(`Opening ${wallet.name}...`);
  };

  const handleBuyNow = () => {
    if (Number.isNaN(numericAmount) || numericAmount < 1) {
      setErrorMsg("Minimum amount is 1 USDT.");
      return;
    }
    setErrorMsg("");
    openModal("qr");
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(net.depositAddress);
      setCopied(true);
      showToast(`${currentNetwork} address copied!`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Copy failed");
    }
  };

  const shortWallet = walletAddress
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : "Connect Wallet";

  return (
    <div className="min-h-screen bg-[#0a0414] text-white relative overflow-x-hidden flex flex-col">
      {/* Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute top-[-15%] left-1/2 -translate-x-1/2 w-[700px] h-[550px] bg-purple-700/25 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-15%] right-1/4 w-[450px] h-[450px] bg-fuchsia-700/15 rounded-full blur-[130px]" />
      </div>

      {/* Navbar */}
      <header className="relative z-20 w-full border-b border-white/5 bg-[#0a0414]/75 backdrop-blur-xl sticky top-0">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-600 shadow-lg shadow-purple-500/30">
              <Zap className="w-4 h-4 fill-white text-white" />
            </span>
            <span className="font-extrabold tracking-tight text-base sm:text-lg">
              Flash<span className="text-purple-400">USDT</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 ml-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live Rate
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openModal("qr")}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600/20 hover:bg-purple-600/35 border border-purple-500/40 transition text-xs sm:text-sm font-semibold shadow-sm"
            >
              <Wallet className="w-4 h-4 text-purple-300" />
              <span className={walletAddress ? "text-emerald-300" : ""}>{shortWallet}</span>
            </button>
            {walletAddress && (
              <button
                type="button"
                title="Reconnect / Switch Wallet"
                onClick={() => {
                  openModal("qr");
                  showToast("Reconnect or switch wallet");
                }}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 transition text-purple-300"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-[440px]">
          <div className="text-center mb-6">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
              BUY FLASH{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-400">
                USDT
              </span>
            </h1>
            <div className="flex items-center justify-center gap-4 text-xs text-purple-200/80 mb-2 font-medium">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Fast
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Safe
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Trusted
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Get Flash USDT on BEP20 or TRC20 — rate updates live as you type.
            </p>
          </div>

          {/* Rate Banner */}
          <div className="mb-4 py-3 px-4 rounded-xl bg-gradient-to-r from-purple-900/60 via-fuchsia-900/50 to-purple-900/60 border border-purple-500/35 text-center text-sm font-semibold shadow-lg">
            1 USDT ={" "}
            <span className="text-purple-200">
              {net.rate} Flash USDT ({net.short})
            </span>
          </div>

          {/* Checkout Card */}
          <div className="bg-[#140a26]/90 backdrop-blur-2xl border border-purple-500/30 rounded-2xl p-5 sm:p-6 shadow-2xl shadow-purple-950/70">
            <h2 className="text-center font-bold text-base mb-5 flex items-center justify-center gap-2">
              <Zap className="w-4 h-4 text-purple-400 fill-purple-400/20" /> Buy Flash USDT Now
            </h2>

            {/* 1. Select Network */}
            <div className="mb-4">
              <label className="block text-xs text-gray-300 font-semibold mb-2">
                1. Select Network
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: "BEP20", badge: "BSC", badgeCls: "bg-yellow-400 text-black", sub: "BSC Network" },
                  { key: "TRC20", badge: "TRX", badgeCls: "bg-red-500 text-white", sub: "TRON Network" },
                ].map((item) => {
                  const isActive = currentNetwork === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setCurrentNetwork(item.key)}
                      className={`relative p-3 rounded-xl border text-left transition-all ${
                        isActive
                          ? "bg-purple-800/35 border-purple-400 shadow-[0_0_18px_rgba(168,85,247,0.28)]"
                          : "bg-[#10071f] border-white/10 hover:border-purple-500/40"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${item.badgeCls}`}>
                          {item.badge}
                        </span>
                        <span className="font-bold text-sm">{item.key}</span>
                      </div>
                      <p className="text-[11px] text-gray-400">{item.sub}</p>
                      {isActive && (
                        <Check className="w-4 h-4 text-purple-300 absolute top-3 right-3" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Receiving Address */}
            <div className="mb-4">
              <label className="block text-xs text-gray-300 font-semibold mb-2">
                2. Add Receiving Address
              </label>
              <div className="relative">
                <Link2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={receivingAddress}
                  onChange={(e) => setReceivingAddress(e.target.value)}
                  placeholder={net.placeholder}
                  className="w-full bg-[#10071f] border border-purple-500/20 focus:border-purple-400 rounded-xl py-3 pl-10 pr-3 text-sm text-white placeholder-gray-500 outline-none transition"
                />
              </div>
              <p className="text-[11px] text-gray-500 mt-1.5">
                Where you want Flash USDT delivered.
              </p>
            </div>

            {/* 3. Enter Amount */}
            <div className="mb-5">
              <label className="block text-xs text-gray-300 font-semibold mb-2">
                3. Enter Amount
              </label>
              <div className="flex items-center gap-2.5">
                <div className="flex-1 bg-white text-black rounded-xl px-3.5 py-2.5 shadow-inner">
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="1.00"
                    className="w-full text-xl font-extrabold outline-none bg-transparent"
                  />
                  <span className="text-[11px] text-gray-500 font-semibold">USDT · Min 1</span>
                </div>

                <div className="w-8 h-8 rounded-full bg-purple-900/50 border border-purple-500/30 flex items-center justify-center shrink-0">
                  <ArrowLeftRight className="w-3.5 h-3.5 text-purple-300" />
                </div>

                <div className="flex-1 bg-purple-900/35 border border-purple-500/40 rounded-xl px-3.5 py-2.5">
                  <p className="text-[9px] uppercase tracking-wider font-semibold text-purple-300">
                    You Will Get
                  </p>
                  <p className="text-xl font-extrabold text-white leading-tight">
                    {outputValue.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-purple-200/80 font-medium">
                    Flash USDT ({net.short})
                  </p>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-3.5 flex items-center gap-2 text-xs text-red-300 bg-red-950/60 border border-red-500/35 p-2.5 rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 active:scale-[0.98] transition shadow-lg shadow-purple-700/40"
            >
              <Zap className="w-4 h-4 fill-white" /> Buy Now
            </button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-4 gap-2 my-6 text-center text-[11px] text-gray-400 font-medium">
            <div className="flex flex-col items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>100% Safe</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span>Instant</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Trusted</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Headphones className="w-4 h-4 text-sky-400" />
              <span>24/7 Support</span>
            </div>
          </div>

          {/* Important Info */}
          <div className="bg-[#140a26]/80 border border-purple-500/20 rounded-xl p-4 text-xs text-gray-300">
            <h3 className="font-bold text-white mb-2 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-purple-400" /> Important
            </h3>
            <ul className="space-y-1.5 text-gray-400 list-disc list-inside">
              <li>
                Network: <span className="text-purple-200 font-medium">{net.short}</span>
              </li>
              <li>
                Rate: 1 USDT = <span className="text-purple-200 font-medium">{net.rate}</span> Flash USDT
              </li>
              <li>Minimum: 1 USDT</li>
              <li>Use the correct network before paying.</li>
            </ul>
          </div>
        </div>
      </main>

      {/* WalletConnect Modal */}
      {modalOpen && (
        <div
          onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="modal-animate w-full max-w-[385px] rounded-[28px] overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.85)] border border-white/10 bg-[#3396ff]">
            <div className="flex items-center justify-between px-5 py-3.5 text-white">
              <div className="flex items-center gap-2 font-bold text-[19px] tracking-tight">
                <img
                  src={WC_ICON}
                  alt="WalletConnect"
                  className="w-7 h-7 rounded-lg bg-white object-contain p-0.5"
                />
                <span>WalletConnect</span>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-black/85 hover:bg-black flex items-center justify-center text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#0e1014] rounded-t-[26px] pt-4 pb-5 px-5">
              <div className="relative flex items-center justify-center mb-3">
                <h3 className="text-white font-bold text-[18px]">Connect your wallet</h3>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  title="Copy Deposit Address"
                  className="absolute right-0 text-[#3396ff] hover:text-blue-400 transition p-1"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Copy className="w-5 h-5" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5 bg-[#181b22] p-1 rounded-xl mb-4 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab("qr")}
                  className={`py-1.5 rounded-lg transition ${
                    activeTab === "qr" ? "bg-[#3396ff] text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  Scan QR
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("wallets")}
                  className={`py-1.5 rounded-lg transition ${
                    activeTab === "wallets" ? "bg-[#3396ff] text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  All Wallets (12)
                </button>
              </div>

              {activeTab === "qr" ? (
                <div>
                  <div className="flex items-center justify-between text-xs mb-2.5 px-1">
                    <div className="flex items-center gap-1.5 text-[#3396ff] font-semibold">
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <ScanLine className="w-3.5 h-3.5" />
                      <span>Scan with your wallet</span>
                    </div>
                  </div>

                  <div className="bg-white rounded-[24px] p-4 flex items-center justify-center shadow-inner mb-4 relative">
                    <img
                      src={qrUrl}
                      alt="WalletConnect QR Code"
                      className="w-[220px] h-[220px] object-contain"
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <img
                        src={WC_ICON}
                        alt="WC"
                        className="w-11 h-11 rounded-2xl bg-white p-1.5 shadow-md border border-gray-100"
                      />
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-3">
                    <div className="flex items-center justify-between mb-2.5 px-1">
                      <span className="text-[#3396ff] text-xs font-semibold flex items-center gap-1.5">
                        <Monitor className="w-3.5 h-3.5" /> Desktop / Apps
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setQrNonce((n) => n + 1);
                          showToast("QR Code refreshed!");
                        }}
                        className="text-[11px] text-gray-400 hover:text-white flex items-center gap-1 transition"
                      >
                        <RefreshCw className="w-3 h-3" /> Refresh QR
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center">
                      {REAL_WALLETS.slice(0, 3).map((wallet) => (
                        <button
                          key={wallet.name}
                          type="button"
                          onClick={() => handleWalletClick(wallet)}
                          className="flex flex-col items-center gap-1.5 group p-2 rounded-2xl hover:bg-white/5 transition"
                        >
                          <WalletIcon wallet={wallet} />
                          <span className="text-[11px] font-medium text-gray-200 truncate w-full">
                            {wallet.short}
                          </span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => setActiveTab("wallets")}
                        className="flex flex-col items-center gap-1.5 group p-2 rounded-2xl hover:bg-white/5 transition"
                      >
                        <div className="w-[52px] h-[52px] rounded-[16px] bg-[#1e2128] border border-white/15 grid grid-cols-2 gap-1 p-2 shadow-lg group-hover:scale-105 transition">
                          <div className="rounded-sm bg-[#F0B90B]" />
                          <div className="rounded-sm bg-[#00F0FF]" />
                          <div className="rounded-sm bg-[#2980FE]" />
                          <div className="rounded-sm bg-[#AB9FF2]" />
                        </div>
                        <span className="text-[11px] font-medium text-gray-200 truncate w-full">
                          View All
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3 max-h-[340px] overflow-y-auto wallet-scroll pr-1 py-1 text-center">
                  {REAL_WALLETS.map((wallet) => (
                    <button
                      key={wallet.name}
                      type="button"
                      onClick={() => handleWalletClick(wallet)}
                      className="flex flex-col items-center gap-1.5 group p-2 rounded-2xl hover:bg-white/5 transition"
                    >
                      <WalletIcon wallet={wallet} />
                      <span className="text-[11px] font-medium text-gray-200 truncate w-full">
                        {wallet.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
