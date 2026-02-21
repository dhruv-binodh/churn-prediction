import { useState } from "react";
import { useNavigate } from "react-router";
import { Users, CreditCard, DollarSign, Wifi, ArrowRight } from "lucide-react";
import RetroWindow from "../components/retro-window";
import SectionHeading from "../components/section-heading";
import { SelectField, SliderField, NumberField } from "../components/form-field";

const mono = '"Space Mono", monospace';

export default function PredictPage() {
  const navigate = useNavigate();

  const [gender, setGender] = useState("Female");
  const [senior, setSenior] = useState("No");
  const [partner, setPartner] = useState("Yes");
  const [dependents, setDependents] = useState("No");

  const [tenure, setTenure] = useState(12);
  const [contract, setContract] = useState("Month-to-month");
  const [paperless, setPaperless] = useState("Yes");
  const [payment, setPayment] = useState("Electronic check");

  const [monthly, setMonthly] = useState(70);
  const [total, setTotal] = useState(840);

  const [phone, setPhone] = useState("Yes");
  const [multipleLines, setMultipleLines] = useState("No");
  const [internet, setInternet] = useState("Fiber optic");
  const [security, setSecurity] = useState("No");
  const [backup, setBackup] = useState("No");
  const [deviceProtection, setDeviceProtection] = useState("No");
  const [techSupport, setTechSupport] = useState("Yes");
  const [streamingTV, setStreamingTV] = useState("No");
  const [streamingMovies, setStreamingMovies] = useState("No");

  const handlePredict = () => {
    navigate("/results");
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative overflow-hidden border-b border-[#2a2a2a] bg-[#0a0a0a]">
        {/* Decorative grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(#818cf8 1px, transparent 1px), linear-gradient(90deg, #818cf8 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Subtle glow */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#818cf8]/5 blur-[80px]" />

        <div className="relative mx-auto max-w-[1440px] px-6 py-16 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded border border-[#2a2a2a] bg-[#141414] px-3 py-1.5">
            <div className="h-1.5 w-1.5 rounded-full bg-[#28c840] animate-pulse" />
            <span
              className="text-[#6b6560]"
              style={{
                fontFamily: mono,
                fontSize: "10px",
                fontWeight: 400,
                letterSpacing: "0.06em",
              }}
            >
              Powered by XGBoost // 85% ROC-AUC
            </span>
          </div>

          <h1
            className="mx-auto max-w-2xl text-[#e8e4d9]"
            style={{
              fontFamily: mono,
              fontSize: "28px",
              fontWeight: 700,
              lineHeight: "1.3",
              letterSpacing: "-0.01em",
            }}
          >
            Predict Customer{" "}
            <span className="text-[#818cf8]">Churn</span>
          </h1>

          <p
            className="mx-auto mt-3 max-w-lg text-[#6b6560]"
            style={{
              fontFamily: mono,
              fontSize: "12px",
              fontWeight: 400,
              lineHeight: "1.7",
            }}
          >
            AI-powered predictions to identify at-risk
            <br />
            telecom customers before they leave
          </p>

          {/* ASCII decorative line */}
          <div
            className="mt-6 text-[#2a2a2a]"
            style={{ fontFamily: mono, fontSize: "11px" }}
          >
            {"- - - - - - - - - - - - - - - - - - - - - - -"}
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-[1440px] px-6 py-10">
        <SectionHeading title="Customer Profile" />

        {/* Demographics, Account, Charges */}
        <div className="mb-6 grid grid-cols-3 gap-4">
          <RetroWindow title="demographics.conf">
            <div className="mb-3 flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-[#818cf8]" />
              <span
                className="text-[#e8e4d9]"
                style={{ fontFamily: mono, fontSize: "12px", fontWeight: 700 }}
              >
                Demographics
              </span>
            </div>
            <div className="space-y-3">
              <SelectField label="Gender" options={["Female", "Male"]} value={gender} onChange={setGender} />
              <SelectField label="Senior Citizen" options={["No", "Yes"]} value={senior} onChange={setSenior} />
              <SelectField label="Partner" options={["Yes", "No"]} value={partner} onChange={setPartner} />
              <SelectField label="Dependents" options={["No", "Yes"]} value={dependents} onChange={setDependents} />
            </div>
          </RetroWindow>

          <RetroWindow title="account.conf">
            <div className="mb-3 flex items-center gap-2">
              <CreditCard className="h-3.5 w-3.5 text-[#818cf8]" />
              <span
                className="text-[#e8e4d9]"
                style={{ fontFamily: mono, fontSize: "12px", fontWeight: 700 }}
              >
                Account
              </span>
            </div>
            <div className="space-y-3.5">
              <SliderField label="Tenure" min={0} max={72} value={tenure} unit=" mo" onChange={setTenure} />
              <SelectField label="Contract" options={["Month-to-month", "One year", "Two year"]} value={contract} onChange={setContract} />
              <SelectField label="Paperless Billing" options={["Yes", "No"]} value={paperless} onChange={setPaperless} />
              <SelectField label="Payment Method" options={["Electronic check", "Mailed check", "Bank transfer", "Credit card"]} value={payment} onChange={setPayment} />
            </div>
          </RetroWindow>

          <RetroWindow title="charges.conf">
            <div className="mb-3 flex items-center gap-2">
              <DollarSign className="h-3.5 w-3.5 text-[#818cf8]" />
              <span
                className="text-[#e8e4d9]"
                style={{ fontFamily: mono, fontSize: "12px", fontWeight: 700 }}
              >
                Charges
              </span>
            </div>
            <div className="space-y-3.5">
              <SliderField label="Monthly Charges" min={18} max={120} value={monthly} prefix="$" onChange={setMonthly} />
              <NumberField label="Total Charges" value={total} prefix="$" onChange={setTotal} />
            </div>
          </RetroWindow>
        </div>

        {/* Services */}
        <div className="mb-8">
          <RetroWindow title="services.conf">
            <div className="mb-3 flex items-center gap-2">
              <Wifi className="h-3.5 w-3.5 text-[#818cf8]" />
              <span
                className="text-[#e8e4d9]"
                style={{ fontFamily: mono, fontSize: "12px", fontWeight: 700 }}
              >
                Services
              </span>
            </div>
            <div className="grid grid-cols-3 gap-x-5 gap-y-3">
              <SelectField label="Phone Service" options={["Yes", "No"]} value={phone} onChange={setPhone} />
              <SelectField label="Multiple Lines" options={["No", "Yes", "No phone service"]} value={multipleLines} onChange={setMultipleLines} />
              <SelectField label="Internet Service" options={["Fiber optic", "DSL", "No"]} value={internet} onChange={setInternet} />
              <SelectField label="Online Security" options={["No", "Yes", "No internet service"]} value={security} onChange={setSecurity} />
              <SelectField label="Online Backup" options={["No", "Yes", "No internet service"]} value={backup} onChange={setBackup} />
              <SelectField label="Device Protection" options={["No", "Yes", "No internet service"]} value={deviceProtection} onChange={setDeviceProtection} />
              <SelectField label="Tech Support" options={["Yes", "No", "No internet service"]} value={techSupport} onChange={setTechSupport} />
              <SelectField label="Streaming TV" options={["No", "Yes", "No internet service"]} value={streamingTV} onChange={setStreamingTV} />
              <SelectField label="Streaming Movies" options={["No", "Yes", "No internet service"]} value={streamingMovies} onChange={setStreamingMovies} />
            </div>
          </RetroWindow>
        </div>

        {/* CTA */}
        <div className="flex justify-center pb-12">
          <button
            onClick={handlePredict}
            className="group flex items-center gap-2.5 rounded border border-[#818cf8]/30 bg-[#818cf8]/10 px-6 py-2.5 text-[#818cf8] transition-all hover:border-[#818cf8]/50 hover:bg-[#818cf8]/15 active:scale-[0.98]"
            style={{
              fontFamily: mono,
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.04em",
            }}
          >
            Run Prediction
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
