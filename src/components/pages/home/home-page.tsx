import { ReactElement } from 'react';
import { FaArrowRight, FaDownload, FaEnvelope } from 'react-icons/fa';
import { ActionLink } from '@/components/base/action-link/action-link';
import { Container } from '@/components/base/container/container';
import { Image } from '@/components/base/image/image';
import { PageIntro } from '@/components/base/page-intro/page-intro';
import { SectionHeading } from '@/components/base/section-heading/section-heading';
import { Surface } from '@/components/base/surface/surface';
import { Tag } from '@/components/base/tag/tag';
import { Avatar } from '@/components/pages/home/photos/avatar';
import {
  featuredWorkTeaser,
  homeProcessSteps,
  homeProofItems,
  homeServiceCards,
} from './home-page.const';

export function HomePageView(): ReactElement {
  return (
    <Container className="space-y-16 md:space-y-24">
      <section>
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
          <PageIntro
            title={
              <>
                <span className="block">Building interfaces.</span>{' '}
                <span className="block">Engineering</span>{' '}
                <span className="block">with agents.</span>
              </>
            }
            description="Software engineer building web platforms, developer tools and agentic systems."
            actions={
              <>
                <ActionLink to="/projects" size="large">
                  View selected work
                  <FaArrowRight className="h-3.5 w-3.5" />
                </ActionLink>
                <ActionLink to="/contact" variant="secondary" size="large">
                  Contact me
                </ActionLink>
              </>
            }
          />
          <div className="mx-auto w-full max-w-xs lg:max-w-md">
            <Avatar />
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {homeProofItems.map(item => (
            <Surface key={item.label} variant="subtle" padding="small">
              <p className="text-3xl font-semibold tracking-tight text-content md:text-4xl">
                {item.value}
              </p>
              <p className="eyebrow mt-3">{item.label}</p>
              <p className="mt-3 text-sm leading-6 text-content-muted">
                {item.detail}
              </p>
            </Surface>
          ))}
        </div>
      </section>

      <section className="space-y-9">
        <SectionHeading
          eyebrow="What I bring"
          title="From product requirements to production-ready UI."
          description="I work across implementation, interface polish, and frontend structure—wherever the product needs more clarity or the team needs a stronger foundation."
        />

        <div className="grid gap-5 md:grid-cols-2">
          {homeServiceCards.map((card, index) => (
            <Surface key={card.title}>
              <p className="eyebrow">0{index + 1}</p>
              <h3 className="mt-4 text-2xl font-semibold tracking-tight text-content">
                {card.title}
              </h3>
              <p className="mt-4 text-base leading-7 text-content-muted">
                {card.description}
              </p>
            </Surface>
          ))}
        </div>
      </section>

      <section className="space-y-9">
        <SectionHeading
          eyebrow="Selected work"
          title="Product work where clarity matters."
          description="A representative travel platform with dense search, comparison, and booking decisions."
        />

        <Surface variant="elevated" padding="none" className="overflow-hidden">
          <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:p-6">
            <div className="self-start overflow-hidden bg-line/30">
              <Image
                imageSrc={featuredWorkTeaser.image}
                alt={`${featuredWorkTeaser.title} project interface`}
                width={featuredWorkTeaser.imageWidth}
                height={featuredWorkTeaser.imageHeight}
                className="aspect-video object-cover"
                fallbackClassName="aspect-video"
              />
            </div>

            <div className="flex flex-col justify-between gap-6 p-6 lg:p-5">
              <div className="space-y-5">
                <div className="space-y-3">
                  <p className="eyebrow">Featured project</p>
                  <h3 className="text-3xl font-semibold tracking-tight text-content">
                    {featuredWorkTeaser.title}
                  </h3>
                  <p className="text-base leading-7 text-content-muted">
                    {featuredWorkTeaser.summary}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Surface variant="subtle" padding="small">
                    <p className="eyebrow">Role</p>
                    <p className="mt-2 text-sm leading-6 text-content">
                      {featuredWorkTeaser.role}
                    </p>
                  </Surface>
                  <Surface variant="subtle" padding="small">
                    <p className="eyebrow">Why it matters</p>
                    <p className="mt-2 text-sm leading-6 text-content">
                      {featuredWorkTeaser.value}
                    </p>
                  </Surface>
                </div>

                <div className="flex flex-wrap gap-2">
                  {featuredWorkTeaser.stack.map(technology => (
                    <Tag key={technology}>{technology}</Tag>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <ActionLink to="/projects" variant="primary">
                  Explore projects
                  <FaArrowRight className="h-3.5 w-3.5" />
                </ActionLink>
                <ActionLink
                  href={featuredWorkTeaser.link}
                  external
                  variant="secondary"
                >
                  Visit live project
                </ActionLink>
              </div>
            </div>
          </div>
        </Surface>
      </section>

      <section className="space-y-9">
        <SectionHeading
          eyebrow="How I work"
          title="A practical path from problem to polished interface."
          description="Understand the workflow, simplify the decisions, build the right structure, and finish the details that shape the experience."
        />

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {homeProcessSteps.map((step, index) => (
            <Surface key={step.title}>
              <p className="eyebrow">Step {index + 1}</p>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-content">
                {step.title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-content-muted">
                {step.description}
              </p>
            </Surface>
          ))}
        </div>
      </section>

      <section>
        <Surface variant="elevated" padding="large">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <SectionHeading
              eyebrow="Start the conversation"
              title="Need experienced frontend help on a complex interface?"
              description="I can help with a redesign, a focused product build, or frontend work that needs stronger structure and polish."
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-col">
              <ActionLink to="/contact" variant="primary" size="large">
                <FaEnvelope className="h-4 w-4" />
                Contact me
              </ActionLink>
              <ActionLink
                href="/files/cv_demidovich_2026.pdf"
                variant="secondary"
                size="large"
                download
              >
                <FaDownload className="h-4 w-4" />
                Download CV
              </ActionLink>
              <ActionLink to="/projects" variant="tertiary" size="large">
                Review projects
                <FaArrowRight className="h-3.5 w-3.5" />
              </ActionLink>
            </div>
          </div>
        </Surface>
      </section>
    </Container>
  );
}
