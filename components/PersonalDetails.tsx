"use client";

import { useRouter } from "next/navigation";
import React, { ChangeEvent, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { Card, CardContent } from "@/components/ui/card";
import { usePersonalDetailsStore } from "@/stores/personalDetailsStore";
import { toast } from "sonner";
import { useInsuranceStore } from "@/stores/insuranceStore";
import { UserCircle, Fingerprint, Mail, Phone } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TabsContent } from "@radix-ui/react-tabs";
import { PersonalDetails as PersonalDetailsType } from "@/types/data";
import { validateEmail } from "@/utilities/validation-schemas";
import { usePageDraft } from "@/hooks/usePageDraft";

type Edits = Partial<Omit<PersonalDetailsType, "ntsaRegistered">>;

type Props = {
  motor_type: string | undefined;
  product_type: string | undefined;
};

const PersonalDetails = ({ motor_type, product_type }: Props) => {
  const { personalDetails, setPersonalDetails } = usePersonalDetailsStore();
  const router = useRouter();
  const setCoverStep = useInsuranceStore((state) => state.setCoverStep);
  const isCoOwned = useInsuranceStore((state) => state.isCoOwned);

  // What the customer has typed here, kept as page drafts so that a reload (such as
  // switching "Desktop site" on a phone) keeps it. The details already known, such
  // as the owner found by the vehicle search, are read from the store as the page
  // renders rather than copied in when it opens, as a reloaded page opens before
  // the store has been read.
  const [ownerEdits, setOwnerEdits, clearOwnerEdits] = usePageDraft<Edits>(
    "personal-details:owner",
    {},
  );
  const [proposerEdits, setProposerEdits, clearProposerEdits] =
    usePageDraft<Edits>("personal-details:proposer", {});

  const form = {
    firstName: personalDetails.user.firstName || "",
    lastName: personalDetails.user.lastName || "",
    phoneNumber: personalDetails.user.phoneNumber || "",
    email: "",
    idNumber: personalDetails.user.idNumber || "",
    kraPin: personalDetails.user.kraPin || "",
    ...ownerEdits,
  };

  const secondaryForm = {
    firstName: personalDetails.secondary_user?.firstName || "",
    lastName: personalDetails.secondary_user?.lastName || "",
    phoneNumber: personalDetails.secondary_user?.phoneNumber || "",
    email: personalDetails.secondary_user?.email || "",
    idNumber: personalDetails.secondary_user?.idNumber || "",
    kraPin: personalDetails.secondary_user?.kraPin || "",
    ...proposerEdits,
  };

  useEffect(() => {
    setCoverStep(5);
  }, [setCoverStep]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setOwnerEdits((edits) => ({ ...edits, [name]: value }));
  };
  const handleSecondaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // setting same email on both forms for validation errros remove this later on
    if (name === "email") {
      setOwnerEdits((edits) => ({ ...edits, email: value }));
    }

    setProposerEdits((edits) => ({ ...edits, [name]: value }));
  };

  /**
   * checks for required fields
   */
  const checkRequiredFields = (): boolean => {
    if (isCoOwned && personalDetails.secondary_user) {
      return validateEmail(secondaryForm.email);
    } else {
      return validateEmail(form.email);
    }
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPersonalDetails({ ...form });
    setPersonalDetails({ ...secondaryForm }, "secondary_user");

    if (!checkRequiredFields())
      return toast.error("Please fill in the required details");
    clearOwnerEdits();
    clearProposerEdits();
    toast.success("User details saved.", { duration: 2000 });
    setTimeout(() => {
      router.push(
        `/signup?product_type=${product_type}&motor_type=${motor_type}`,
      );
    }, 200);
  };

  const cancelAction = () => {
    router.back();
  };

  return (
    <Card className="w-full border border-[#d7e8ee] overflow-hidden">
      <CardContent className="p-6">
        {isCoOwned ? (
          <Tabs defaultValue="proposer" className="space-y-6">
            <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto bg-[#f0f6f9]">
              <TabsTrigger
                value="owner"
                className="data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                <UserCircle className="w-4 h-4 mr-2" />
                Owner
              </TabsTrigger>
              <TabsTrigger
                value="proposer"
                className="data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                <UserCircle className="w-4 h-4 mr-2" />
                Proposer
              </TabsTrigger>
            </TabsList>
            <TabsContent value="owner" className="space-y-6">
              <div>
                <p className="font-semibold text-[#1e3a5f] text-base">
                  Owner Details
                </p>
                <p className="text-sm text-slate-600 mt-0.5">
                  Details of the car owner.
                </p>
              </div>
              <PersonalDetailsForm
                form={form}
                handleChange={handleChange}
                isCoOwned={true}
                isOwnerForm={true}
              />
            </TabsContent>
            <TabsContent value="proposer" className="space-y-6">
              <div>
                <p className="font-semibold text-[#1e3a5f] text-base">
                  Proposer Details
                </p>
                <p className="text-sm text-slate-600 mt-0.5">
                  Details of the policy holder.
                </p>
              </div>
              <PersonalDetailsForm
                form={secondaryForm}
                handleChange={handleSecondaryChange}
                isCoOwned={true}
                isOwnerForm={false}
              />
            </TabsContent>
          </Tabs>
        ) : (
          <>
            <div className="mb-6">
              <p className="font-semibold text-[#1e3a5f] text-base">
                Personal Details
              </p>
              <p className="text-sm text-slate-600 mt-0.5">
                Please provide your personal information.
              </p>
            </div>
            <PersonalDetailsForm
              form={form}
              handleChange={handleChange}
              isCoOwned={false}
              isOwnerForm={true}
            />
          </>
        )}
        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button
            variant="outline"
            type="button"
            className="flex-1 border-[#d7e8ee] text-[#1e3a5f] hover:bg-[#f0f6f9]"
            onClick={cancelAction}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="flex-1 text-white">
            Next
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const PersonalDetailsForm = ({
  form,
  handleChange,
  isCoOwned,
  isOwnerForm,
}: {
  form: PersonalDetailsType;
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
  isCoOwned: boolean;
  isOwnerForm?: boolean;
}) => {
  return (
    <form className="space-y-6">
      {/* Name */}
      <div>
        <p className="text-sm font-semibold text-[#1e3a5f] mb-3">Full Name</p>
        <div className="grid grid-cols-2 gap-4">
          <Field>
            <FieldLabel htmlFor="firstName" className="text-sm">
              First Name
            </FieldLabel>
            <Input
              id="firstName"
              name="firstName"
              type="text"
              value={form.firstName}
              onChange={handleChange}
              placeholder="e.g. John"
              readOnly={isOwnerForm}
              disabled={isOwnerForm}
              required
              className="h-11 text-base"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="lastName" className="text-sm">
              Last Name
            </FieldLabel>
            <Input
              id="lastName"
              name="lastName"
              type="text"
              value={form.lastName}
              onChange={handleChange}
              placeholder="e.g. Doe"
              readOnly={isOwnerForm}
              disabled={isOwnerForm}
              required
              className="h-11 text-base"
            />
          </Field>
        </div>
      </div>

      {/* Identity */}
      <div className="border-t border-[#d7e8ee] pt-6">
        <p className="text-sm font-semibold text-[#1e3a5f] mb-4">Identity</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field>
            <FieldLabel htmlFor="idNumber" className="text-sm">
              <Fingerprint className="w-4 h-4 inline mr-2" />
              ID Number
            </FieldLabel>
            <Input
              id="idNumber"
              name="idNumber"
              type="text"
              value={form.idNumber}
              onChange={handleChange}
              placeholder="e.g. 12345678"
              readOnly={isOwnerForm}
              disabled={isOwnerForm}
              required
              className="h-11 text-base"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="kraPin" className="text-sm">
              <UserCircle className="w-4 h-4 inline mr-2" />
              KRA PIN
            </FieldLabel>
            <Input
              id="kraPin"
              name="kraPin"
              type="text"
              value={form.kraPin}
              onChange={handleChange}
              placeholder="e.g. A1234567890B"
              readOnly={isOwnerForm}
              disabled={isOwnerForm}
              required
              className="h-11 text-base"
            />
          </Field>
        </div>
      </div>

      {/* Contact */}
      <div className="border-t border-[#d7e8ee] pt-6">
        <p className="text-sm font-semibold text-[#1e3a5f] mb-4">Contact</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field>
            <FieldLabel htmlFor="phoneNumber" className="text-sm">
              <Phone className="w-4 h-4 inline mr-2" />
              Phone Number<span className="text-red-500">*</span>
            </FieldLabel>
            <Input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              value={form.phoneNumber}
              onChange={handleChange}
              placeholder="e.g. 0712 345 678"
              disabled={isOwnerForm && isCoOwned}
              readOnly={isOwnerForm && isCoOwned}
              required
              className="h-11 text-base"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="emailAddress" className="text-sm">
              <Mail className="w-4 h-4 inline mr-2" />
              Email Address<span className="text-red-500">*</span>
            </FieldLabel>
            <Input
              id="emailAddress"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="e.g. john@example.com"
              disabled={isCoOwned && isOwnerForm}
              readOnly={isCoOwned && isOwnerForm}
              required={isOwnerForm}
              className="h-11 text-base"
            />
          </Field>
        </div>
      </div>
    </form>
  );
};

export default PersonalDetails;
