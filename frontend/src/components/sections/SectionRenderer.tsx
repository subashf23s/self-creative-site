import type { SectionBlock } from "@/types/cms";
import { BlogGridSection } from "./BlogGridSection";
import { ContactFormSection } from "./ContactFormSection";
import { ContentSplitSection } from "./ContentSplitSection";
import { CtaBannerSection } from "./CtaBannerSection";
import { FaqSection } from "./FaqSection";
import { FeaturesSection } from "./FeaturesSection";
import { HeroSection } from "./HeroSection";
import { RichTextSection } from "./RichTextSection";
import { SocialProofSection } from "./SocialProofSection";

export function SectionRenderer({
  sections,
  accentColor,
}: {
  sections: SectionBlock[];
  accentColor: string;
}) {
  return (
    <>
      {sections
        .filter((s) => s.visible !== false)
        .map((section) => {
          switch (section.type) {
            case "hero":
              return (
                <HeroSection
                  key={section.id}
                  section={section}
                  accentColor={accentColor}
                />
              );
            case "features":
              return (
                <FeaturesSection
                  key={section.id}
                  section={section}
                  accentColor={accentColor}
                />
              );
            case "social_proof":
              return (
                <SocialProofSection
                  key={section.id}
                  section={section}
                  accentColor={accentColor}
                />
              );
            case "cta_banner":
              return (
                <CtaBannerSection
                  key={section.id}
                  section={section}
                  accentColor={accentColor}
                />
              );
            case "content_split":
              return (
                <ContentSplitSection
                  key={section.id}
                  section={section}
                  accentColor={accentColor}
                />
              );
            case "blog_grid":
              return (
                <BlogGridSection
                  key={section.id}
                  section={section}
                  accentColor={accentColor}
                />
              );
            case "contact_form":
              return (
                <ContactFormSection
                  key={section.id}
                  section={section}
                  accentColor={accentColor}
                />
              );
            case "faq":
              return <FaqSection key={section.id} section={section} />;
            case "rich_text":
              return <RichTextSection key={section.id} section={section} />;
            default:
              return null;
          }
        })}
    </>
  );
}
