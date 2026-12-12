'use client';
import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import CheckoutModal from '@/components/CheckoutModal';
import { env } from '@/lib/env';
import styles from './page.module.css';

export default function HomePage() {
  const [checkoutPlan, setCheckoutPlan] = useState<string | null>(null);
  const [isAnnual, setIsAnnual] = useState(false);

  return (
    <>
      <Navbar
        onSignup={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
      />

      {/* HERO */}
      <section className={styles.hero} id="home">
        <div className={styles.heroInner}>
          <div className={styles.heroContent}>
            <div className={styles.badge}>CLOUD MANAGEMENT</div>
            <h1 className={styles.heroH1}>The modern way to run your <span className={styles.highlight}>school.</span></h1>
            <p className={styles.heroSubhead}>
              Trusted by educational institutions to manage grades, attendance, and staff seamlessly. All your data, synced and secured.
            </p>

            <div className={styles.featurePillars}>
              <div className={styles.pillarItem}>
                <div className={`${styles.pillarIcon} ${styles.orangeIcon}`}>⚡</div>
                <span>Offline-first technology</span>
              </div>
              <div className={styles.pillarItem}>
                <div className={`${styles.pillarIcon} ${styles.blueIcon}`}>📊</div>
                <span>Real-time synchronization</span>
              </div>
              <div className={styles.pillarItem}>
                <div className={`${styles.pillarIcon} ${styles.yellowIcon}`}>🔒</div>
                <span>Bank-grade PIN security</span>
              </div>
            </div>

            <div className={styles.heroBtns}>
              <button type="button" className={styles.btnPrimary} onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}>Get Started</button>
              <a href="#how-it-works" className={styles.btnOutline}>See How It Works</a>
            </div>
          </div>

          <div className={styles.heroVisualWrapper}>
            {/* Top Floating Badge */}
            <div className={styles.floatBadgeTopRight}>
              <span className={styles.badgeIcon}>📊</span> Grade Analytics
            </div>

            {/* Main Interactive Login Card Showcase */}
            <div className={styles.loginCardShowcase}>
              <div className={styles.loginHatIcon}>
                🎓
              </div>
              <h2 className={styles.loginTitle}>School Login</h2>
              <p className={styles.loginSubtitle}>Enter your school&apos;s unique access PIN to continue.</p>

              <form onSubmit={(e) => { e.preventDefault(); window.location.href = env.NEXT_PUBLIC_APP_URL; }} className={styles.loginFormPreview}>
                <div className={styles.inputGroup}>
                  <label htmlFor="hero-school-code">School Code</label>
                  <input id="hero-school-code" name="schoolCode" type="text" placeholder="e.g. SC-123" readOnly defaultValue="SC-123" />
                  <span className={styles.fieldHint}>The 6-character code given by your provider.</span>
                </div>

                <div className={styles.inputGroup}>
                  <label htmlFor="hero-school-pin">School PIN</label>
                  <input id="hero-school-pin" name="schoolPin" type="password" placeholder="e.g. SCH-7K2P" readOnly defaultValue="SCH-7K2P" />
                  <span className={styles.fieldHint}>Issued by your provider on subscription.</span>
                </div>

                <button type="submit" className={styles.loginSubmitBtn}>Go to School Portal →</button>
              </form>

              <div className={styles.poweredBy}>
                Powered by <strong>Titbeattechsolutions LTD</strong>
              </div>
            </div>

            {/* Bottom Floating Badge */}
            <div className={styles.floatBadgeBottomRight}>
              <span className={styles.badgeIcon}>🔒</span> End-to-End Secure
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className={styles.marqueeSection}>
        <p className={styles.marqueeLabel}>Trusted by schools across Nigeria</p>
        <div className={styles.marqueeTrack}>
          {['🏫 Greenfield Academy','📚 Horizon Schools','🎓 Royal Crown College','🏫 Sunlight Preparatory','📚 Excel International','🎓 New Vista Schools',
            '🏫 Pinnacle Academy','📚 Bright Future College','🎓 Heritage Schools',
            '🏫 Greenfield Academy','📚 Horizon Schools','🎓 Royal Crown College'].map((s,i) => <span key={i}>{s}</span>)}
        </div>
      </div>

      {/* PROMO BANNER & PLATFORM OVERVIEW */}
      <section className={styles.promoBannerSection}>
        <div className={styles.overviewHeaderCard}>
          <div className={styles.overviewBadge}>PRODUCT OVERVIEW</div>
          <h2 className={styles.overviewTitle}>
            Run Your School Smarter. <br />
            <span className={styles.highlight}>Everything in One Place.</span>
          </h2>
          <p className={styles.overviewText}>
            <strong>Titbeat SchoolPro</strong> helps K-12 school admins and teachers manage student records, attendance, roll-call, result generation, track fees, send notifications, and run timetables — all from one dashboard, on any device.
          </p>
          <div className={styles.productTagline}>
            ⚡ <span>A product by <strong>Titbeat Techsolutions</strong></span>
          </div>
        </div>

        {/* STRATEGIC DEVICE MOCKUP SHOWCASE (LAPTOP + SMARTPHONE) */}
        <div className={styles.deviceShowcaseWrapper}>
          {/* Laptop Mockup */}
          <div className={styles.laptopFrame}>
            <div className={styles.laptopTopBar}>
              <div className={styles.laptopCamera} />
            </div>
            <div className={styles.laptopScreen}>
              <div className={styles.browserHeader}>
                <div className={styles.windowDots}>
                  <span className={styles.dotRed} />
                  <span className={styles.dotYellow} />
                  <span className={styles.dotGreen} />
                </div>
                <div className={styles.addressBar}>
                  🔒 https://titbeatschoolpro.titbeattech.com/admin/dashboard
                </div>
                <div className={styles.statusPill}>
                  <span className={styles.pulseDot} /> Live Sync
                </div>
              </div>
              <div className={styles.dashboardUiPreview}>
                <div className={styles.dashHeaderRow}>
                  <div>
                    <h3 className={styles.schoolNameTitle}>Greenfield International Academy</h3>
                    <p className={styles.termSubtitle}>2026/2027 Academic Session — 3rd Term</p>
                  </div>
                  <div className={styles.dashQuickBtns}>
                    <span className={styles.btnMiniPrimary}>+ Add Student</span>
                    <span className={styles.btnMiniOutline}>⚡ Bulk Promote</span>
                  </div>
                </div>

                <div className={styles.metricsGridPreview}>
                  <div className={styles.metricCardMini}>
                    <span className={styles.mIcon}>👨‍🎓</span>
                    <div>
                      <div className={styles.mValText}>1,247</div>
                      <div className={styles.mLblText}>Active Students</div>
                    </div>
                  </div>
                  <div className={styles.metricCardMini}>
                    <span className={styles.mIcon}>💳</span>
                    <div>
                      <div className={styles.mValText}>₦4,250,000</div>
                      <div className={styles.mLblText}>Fees Collected</div>
                    </div>
                  </div>
                  <div className={styles.metricCardMini}>
                    <span className={styles.mIcon}>📊</span>
                    <div>
                      <div className={styles.mValText}>94.8%</div>
                      <div className={styles.mLblText}>Attendance Rate</div>
                    </div>
                  </div>
                </div>

                <div className={styles.tablePreviewBox}>
                  <div className={styles.tableHeadPreview}>
                    <span>Student Name</span>
                    <span>Class</span>
                    <span>Fee Status</span>
                    <span>Result Grade</span>
                    <span>Action</span>
                  </div>
                  <div className={styles.tableRowPreview}>
                    <span className={styles.stName}>Adaeze Okonkwo</span>
                    <span className={styles.stClass}>JSS 2A</span>
                    <span className={styles.badgePaid}>Paid</span>
                    <span className={styles.stGrade}>88.4% (A)</span>
                    <span className={styles.stAction}>View Result</span>
                  </div>
                  <div className={styles.tableRowPreview}>
                    <span className={styles.stName}>Emeka Abubakar</span>
                    <span className={styles.stClass}>SS 3 Science</span>
                    <span className={styles.badgePaid}>Paid</span>
                    <span className={styles.stGrade}>92.1% (A+)</span>
                    <span className={styles.stAction}>View Result</span>
                  </div>
                  <div className={styles.tableRowPreview}>
                    <span className={styles.stName}>Chinedu Danjuma</span>
                    <span className={styles.stClass}>Primary 5B</span>
                    <span className={styles.badgePending}>Partial</span>
                    <span className={styles.stGrade}>79.5% (B)</span>
                    <span className={styles.stAction}>Send Alert</span>
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.laptopBase}>
              <div className={styles.laptopNotchHandle} />
            </div>
          </div>

          {/* Smartphone Mockup (Overlaid with 3D Depth) */}
          <div className={styles.phoneContainerWrapper}>
            <div className={styles.phoneFrame}>
              <div className={styles.phoneDynamicIsland} />
              <div className={styles.phoneScreen}>
                <div className={styles.phoneStatusBar}>
                  <span>9:41</span>
                  <span>📶 🔋</span>
                </div>
                <div className={styles.phoneAppContent}>
                  <div className={styles.phoneHeader}>
                    <div>
                      <div className={styles.phoneAppTitle}>SchoolPro Mobile</div>
                      <div className={styles.phoneTeacherName}>Teacher Portal — Mr. David</div>
                    </div>
                    <div className={styles.phoneAvatar}>👨‍🏫</div>
                  </div>

                  <div className={styles.phoneActionPills}>
                    <div className={styles.pAction}>⚡ Roll-Call</div>
                    <div className={styles.pAction}>📝 Grades</div>
                  </div>

                  <div className={styles.phoneCardMain}>
                    <div className={styles.phoneCardTitle}>JSS 1B Attendance</div>
                    <div className={styles.phoneStatBig}>38 / 40 Present</div>
                    <div className={styles.progressBar}>
                      <div className={styles.progressFill} style={{ width: '95%' }} />
                    </div>
                  </div>

                  <div className={styles.phoneNotificationBox}>
                    <span>🔔 SMS Alert Sent</span>
                    <p>Term 3 Report Cards Ready for 120 Parents.</p>
                  </div>
                </div>

                <div className={styles.phoneNavHome}>
                  <span className={styles.navHomeIndicator} />
                </div>
              </div>
            </div>

            {/* Anchored Directly Below Mobile Smartphone Mockup */}
            <div className={styles.deviceBadgeMobileBelow}>
              📱 <strong>Mobile Staff App</strong> — Fast Attendance & Scores
            </div>
          </div>

          {/* Floating Contextual Badge for Desktop */}
          <div className={styles.deviceBadgeDesktop}>
            💻 <strong>Desktop Admin Portal</strong> — Full Operational Control
          </div>
        </div>

        {/* Existing Promo Banner Image Backup */}
        <div className={styles.promoBannerContainer} style={{ marginTop: '1.5rem' }}>
          <img src="/promo-banner.png" alt="Cloud SaaS App for Modern School Administration" className={styles.promoBannerImage} loading="lazy" decoding="async" />
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className={styles.section}>
        <div className={styles.sectionHead}>
          <p className={styles.sectionLabel}>Key Features</p>
          <h2 className={styles.sectionTitle}>Everything Your School Needs</h2>
          <p className={styles.sectionSub}>Six powerful modules designed to eliminate paperwork and put data at your fingertips.</p>
        </div>
        <div className={styles.featGrid}>
          {[
            ['📊','Admin Dashboard','Real-time insights into attendance, performance & finance — all in one view.'],
            ['🎓','Student Management','Enrollment, profiles, grade tracking & automated report card generation.'],
            ['💳','Fee Management','Automated billing, payment tracking & instant digital receipts for parents.'],
            ['🔔','Smart Notifications','SMS/email alerts for parents, staff & all stakeholders — automatically sent.'],
            ['📅','Timetable Planner','Drag-and-drop scheduling for classes and exams with conflict detection.'],
            ['🔒','Role-Based Security','Fine-grained access control for every user type — principals, teachers & parents.'],
          ].map(([icon,title,desc]) => (
            <div key={title} className={styles.featCard}>
              <div className={styles.featIcon}>{icon}</div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className={styles.section}>
        <div className={styles.sectionHead}>
          <p className={styles.sectionLabel}>How It Works</p>
          <h2 className={styles.sectionTitle}>Up and Running in Minutes</h2>
          <p className={styles.sectionSub}>No IT team needed. Set up your school and go live in three simple steps.</p>
        </div>
        <div className={styles.stepsGrid}>
          {[
            ['1','Sign Up & Set Up','Create your school account, set term dates and configure your profile in minutes.'],
            ['2','Add Students, Staff & Fees','Bulk upload students via CSV. Set fee structures per class, per term and invite staff.'],
            ['3','Run Your School','Collect fees, track attendance, send alerts and generate reports — all from one dashboard.'],
          ].map(([n,t,d]) => (
            <div key={n} className={styles.stepCard}>
              <div className={styles.stepNum}>{n}</div>
              <h3>{t}</h3><p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className={styles.section}>
        <div className={styles.sectionHead}>
          <p className={styles.sectionLabel}>Pricing</p>
          <h2 className={styles.sectionTitle}>Simple, Transparent Plans</h2>
          <p className={styles.sectionSub}>Billed per term — aligned to your school&apos;s fee collection cycle.</p>
          <p className={styles.sectionSub}>💡 All prices in Nigerian Naira (₦) | First-term money-back guarantee. T&amp;C applies.</p>
          <div className={styles.toggleWrap}>
            <span className={!isAnnual ? styles.activeToggle : ''} style={{ cursor: 'pointer' }} onClick={() => setIsAnnual(false)}>Termly</span>
            <button
              type="button"
              aria-label="Toggle annual billing"
              aria-pressed={isAnnual}
              className={`${styles.toggleBtn} ${isAnnual ? styles.toggled : ''}`}
              onClick={() => setIsAnnual(!isAnnual)}
            >
              <div className={styles.toggleKnob} />
            </button>
            <span className={isAnnual ? styles.activeToggle : ''} style={{ cursor: 'pointer' }} onClick={() => setIsAnnual(true)}>Pay annually (3 terms upfront) and save 10%</span>
          </div>
        </div>
        <div className={styles.pricingGrid}>
          {[
            { id:'micro', name:'Micro', desc:'0–200 students (₦300/student)', basePrice:60000, listPrice:100000, features:['Up to 200 students','Unlimited staff accounts','Fee management','Capped SMS/email credits','Basic timetable','Basic analytics dashboard','Email support'], popular:false },
            { id:'starter', name:'Starter', desc:'201–500 students (₦300/student)', basePrice:150000, listPrice:250000, features:['Up to 500 students','Unlimited staff accounts','Fee management','Capped SMS/email credits','Full timetable','Full analytics dashboard','Email support'], popular:false },
            { id:'growth',  name:'Growth',  desc:'501–1,000 students (₦300/student)', basePrice:300000, listPrice:500000, features:['Up to 1,000 students','Unlimited staff accounts','Fee management','Higher credit pool','Full timetable','Full analytics dashboard','Priority support'], popular:true },
            { id:'enterprise', name:'Enterprise', desc:'1,001+ students (₦300/student)', basePrice:300000, listPrice:500000, features:['Unlimited students','Unlimited staff accounts','Custom credit pool','Multi-branch support','API integrations','Dedicated account manager','Dedicated SLA support'], popular:false, isCustom: true, plus: true },
          ].map(plan => {
            const currentPrice = isAnnual ? plan.basePrice * 3 * 0.9 : plan.basePrice;
            const listPriceCurrent = isAnnual ? plan.listPrice * 3 * 0.9 : plan.listPrice;
            const priceStr = currentPrice.toLocaleString();
            const listStr = listPriceCurrent.toLocaleString();
            return (
            <div key={plan.id} className={`${styles.priceCard} ${plan.popular ? styles.popular : ''}`}>
              {plan.popular && <div className={styles.popularBadge}>★ MOST POPULAR</div>}
              <div className={styles.priceTier}>{plan.name}</div>
              <div className={styles.priceDesc}>{plan.desc}</div>
              
              <div className={styles.priceAmount}>
                {plan.isCustom ? (
                  <span style={{ fontSize: '1.8rem' }}>Custom</span>
                ) : (
                  <><span className={styles.currency}>₦</span>{priceStr}{plan.plus ? '+' : ''}</>
                )}
              </div>
              
              {plan.id === 'enterprise' ? (
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '1rem', marginTop: '-0.3rem' }}>
                  List: ₦{listStr}{plan.plus ? ' + ₦300/student beyond 1k' : ''} <br/>(Floor at list - 25%)
                </div>
              ) : (
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '1rem', marginTop: '-0.3rem' }}>
                  <span style={{ textDecoration: 'line-through' }}>₦{listStr}</span> list price
                </div>
              )}
              <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, marginBottom: '1rem', lineHeight: 1.4 }}>
                Special ₦300/student promo locked for your first academic year (3 terms). Offer limited to the first 150 schools.
              </div>
              <hr className={styles.priceDivider}/>
              <ul className={styles.priceFeatures}>
                {plan.features.map(f => <li key={f}>{f}</li>)}
              </ul>
              <button
                type="button"
                className={plan.popular ? styles.btnPrimary : styles.btnOutlinePlan}
                onClick={() => setCheckoutPlan(plan.id)}>
                {plan.isCustom ? 'Request Enterprise Verification' : 'Get Started'}
              </button>
            </div>
          )})}
        </div>
        <div style={{ textAlign: 'center', marginTop: '3rem', fontSize: '1rem', color: 'var(--muted)' }}>
          <p>🛡️ <strong>First-term money-back guarantee</strong> — if it&apos;s not right for your school, we refund it.</p>
          <p style={{ marginTop: '0.5rem' }}>🎁 <strong>Refer a school, get a free term.</strong></p>
        </div>
      </section>

      {/* FEATURE COMPARISON */}
      <section className={styles.section} id="compare">
        <div className={styles.sectionHead}>
          <p className={styles.sectionLabel}>Compare</p>
          <h2 className={styles.sectionTitle}>Feature Comparison</h2>
        </div>
        <div className={styles.tableWrapper}>
          <table className={styles.compareTable}>
            <thead>
              <tr>
                <th>Feature</th>
                <th>Micro</th>
                <th>Starter</th>
                <th>Growth</th>
                <th>Enterprise</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Student management</td><td>Up to 200</td><td>Up to 500</td><td>Up to 1,000</td><td>Unlimited</td></tr>
              <tr><td>Staff accounts</td><td>Unlimited</td><td>Unlimited</td><td>Unlimited</td><td>Unlimited</td></tr>
              <tr><td>Fee management</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td></tr>
              <tr><td>SMS/email notifications</td><td>Capped credits</td><td>Capped credits</td><td>Higher credit pool</td><td>Custom pool</td></tr>
              <tr><td>Timetable planner</td><td>Basic</td><td>Full</td><td>Full</td><td>Full</td></tr>
              <tr><td>Analytics dashboard</td><td>Basic</td><td>Full</td><td>Full</td><td>Full</td></tr>
              <tr><td>Multi-branch support</td><td>✗</td><td>✗</td><td>✗</td><td>✓</td></tr>
              <tr><td>API integrations</td><td>✗</td><td>✗</td><td>✗</td><td>✓</td></tr>
              <tr><td>Dedicated account manager</td><td>✗</td><td>✗</td><td>✗</td><td>✓</td></tr>
              <tr><td>Support</td><td>Email</td><td>Email</td><td>Priority</td><td>Dedicated SLA</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* TRUST BADGES */}
      <section className={styles.trustSection}>
        <div className={styles.trustBadges}>
          {[
            ['🔒', '256-bit SSL Encryption'],
            ['⚡', '99.9% Uptime SLA'],
            ['💳', 'Paystack, Bank Transfer & Flutterwave'],
            ['🇳🇬', 'NDPR Compliant'],
            ['🔄', 'Cancel Anytime']
          ].map(([icon, label]) => (
            <div key={label} className={styles.trustBadge}>
              <span className={styles.trustIcon}>{icon}</span>
              <span className={styles.trustLabel}>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className={styles.section} id="testimonials">
        <div className={styles.sectionHead}>
          <p className={styles.sectionLabel}>Social Proof</p>
          <h2 className={styles.sectionTitle}>Loved by School Admins</h2>
          <p className={styles.sectionSub}>Real feedback from proprietors across Nigeria.</p>
        </div>
        <div className={styles.testiGrid}>
          {[
            { q:'"We used to spend 3 days every term chasing fee payments. Now parents pay online and we get instant alerts."', name:'Adaeze Nwosu', role:'Proprietress, Greenfield Academy, Lagos', color:'#4472C4' },
            { q:'"The timetable planner alone saved us hours every term. And parents love the SMS updates."', name:'Emmanuel Okafor', role:'Head Teacher, Horizon Schools, Abuja', color:'#ED7D31' },
            { q:'"Setting up was so easy. Within one day our bursar was collecting fees on their phones. Incredible."', name:'Funke Adeyemi', role:'Principal, Royal Crown College, Ibadan', color:'#70AD47' },
          ].map(t => (
            <div key={t.name} className={styles.testiCard}>
              <div className={styles.stars}>★★★★★</div>
              <p className={styles.quote}>{t.q}</p>
              <div className={styles.author}>
                <div className={styles.avatar} style={{ background: `linear-gradient(135deg,${t.color},${t.color}99)` }}>{t.name[0]}</div>
                <div><div className={styles.authorName}>{t.name}</div><div className={styles.authorRole}>{t.role}</div></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className={styles.section}>
        <div className={styles.aboutGrid}>
          <div>
            <p className={styles.sectionLabel}>About Us</p>
            <h2 className={styles.sectionTitle}>Built for Nigerian Schools, by Nigerians.</h2>
            <p className={styles.sectionSub}>Titbeat Techsolutions was born out of a simple observation: Nigerian school administrators and teachers spend too much time on paperwork, and not enough time on what truly matters—shaping the future of our children. <strong>Titbeat SchoolPro</strong> was built to change that — giving every Nigerian school access to enterprise-grade management tools at an affordable subscription.</p>
            <button type="button" className={styles.btnPrimary} style={{ marginTop:'1.5rem' }} onClick={() => document.getElementById('community-socials')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Join Our Growing Community</button>
          </div>
          <div className={styles.aboutCards}>
            {[['🎯','Mission','Empower Nigerian Schools'],['🌍','Market','Nigerian K-12 Private Schools'],['📋','Compliance','NDPR Compliant'],['📱','Access','Mobile-First Design']].map(([icon,h,v]) => (
              <div key={h} className={styles.ovCard}><div className={styles.ovIcon}>{icon}</div><h4>{h}</h4><div className={styles.ovVal}>{v}</div></div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className={styles.section} id="faq">
        <div className={styles.sectionHead}>
          <p className={styles.sectionLabel}>FAQ</p>
          <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
        </div>
        <div className={styles.faqList}>
          <FaqItem q="How does billing and the money-back guarantee work?" a="Plans are billed per term (or annually for 3 terms upfront with a 10% discount). We also back every new school with a first-term money-back guarantee — if Titbeat SchoolPro isn't right for your school, we refund it. T&C applies."/>
          <FaqItem q="What payment methods are supported?" a="We accept card payments (Visa, Mastercard, Verve), bank transfers and USSD payments via Paystack — the most popular payment methods for Nigerian schools."/>
          <FaqItem q="Can I switch plans later?" a="Yes. You can upgrade or downgrade your plan at any time. Upgrades take effect immediately; downgrades apply from the next billing term."/>
          <FaqItem q="Is my school's data safe?" a="Absolutely. All data is encrypted with 256-bit SSL, stored securely, and we are fully NDPR compliant. We never share your data with third parties without consent."/>
          <FaqItem q="Does it work on mobile phones?" a="Yes — Titbeat SchoolPro is designed mobile-first. It works perfectly on Android and iOS phones, tablets, and desktops. No app download required."/>
        </div>
      </section>

      {/* CONTACT US */}
      <ContactSection />

      {/* CTA */}
      <section className={styles.ctaSection}>
        <p className={styles.sectionLabel}>Get Started Today</p>
        <h2>Let&apos;s Build the <span className={styles.ctaGradient}>Future of Education</span></h2>
        <p><strong>Titbeat SchoolPro</strong> — Empowering schools, one subscription at a time. <br/><span style={{ fontSize: '0.9em', opacity: 0.7 }}>A product by Titbeat Techsolutions</span></p>
        <div className={styles.ctaBtns}>
          <button type="button" className={styles.btnPrimary} onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}>View Pricing &amp; Subscribe</button>
          <button type="button" className={styles.btnOutline} onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>Talk to Sales</button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.footerMain}>
          <div className={styles.footerBrand}>
            <Link href="/" className={styles.footerLogo} style={{ textDecoration: 'none', color: '#fff' }}>
              <img src="/tbt-logo.png" alt="TitbeatTech Solutions Logo" style={{ height: '36px', width: 'auto', flexShrink: 0 }} loading="lazy" decoding="async" />
              <span style={{ fontSize: 'clamp(0.95rem, 4vw, 1.2rem)', fontWeight: 900, letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>TITBEATTECH SOLUTIONS</span>
            </Link>
            <p>Empowering Nigerian K-12 schools with a modern, cloud-based platform to streamline operations, fees, and communication.</p>
            <div className={styles.socials}>
              <a href="https://web.facebook.com/profile.php?id=61591661423267" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg viewBox="0 0 320 512" fill="currentColor" width="18" height="18"><path d="M279.1 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.4 0 225.4 0c-73.22 0-121.1 44.38-121.1 124.7v70.62H22.89V288h81.39v224h100.2V288z"/></svg></a>
              <a href="https://www.linkedin.com/company/titbeattechsolutions/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><svg viewBox="0 0 448 512" fill="currentColor" width="18" height="18"><path d="M100.3 448H7.4V148.9h92.9zM53.8 108.1C24.1 108.1 0 83.5 0 53.8a53.8 53.8 0 0 1 107.6 0c0 29.7-24.1 54.3-53.8 54.3zM447.9 448h-92.7V302.4c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7V448h-92.8V148.9h89.1v40.8h1.3c12.4-23.5 42.7-48.3 87.9-48.3 94 0 111.3 61.9 111.3 142.3V448z"/></svg></a>
              <a href="https://www.tiktok.com/@titbeattechsolution" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><svg viewBox="0 0 448 512" fill="currentColor" width="18" height="18"><path d="M448 209.9a210.1 210.1 0 0 1 -122.8-39.3V349.4A162.6 162.6 0 1 1 185 188.3V278.2a74.6 74.6 0 1 0 52.2 71.2V0l88 0a121.2 121.2 0 0 0 1.9 22.2h0A122.2 122.2 0 0 0 381 102.4a121.4 121.4 0 0 0 67 20.1z"/></svg></a>
              <a href="https://www.youtube.com/@TitbeatTechSolutions" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><svg viewBox="0 0 576 512" fill="currentColor" width="18" height="18"><path d="M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z"/></svg></a>
              <a href="https://www.instagram.com/titbeattech/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg viewBox="0 0 448 512" fill="currentColor" width="18" height="18"><path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"/></svg></a>
              <a href="mailto:titbeattechsolutions@gmail.com" aria-label="Email"><svg viewBox="0 0 512 512" fill="currentColor" width="18" height="18"><path d="M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z"/></svg></a>
            </div>
          </div>
          <div className={styles.footerCol}><h4>Product</h4><a href="#features">Features</a><a href="#pricing">Pricing</a><a href="#how-it-works">How it Works</a></div>
          <div className={styles.footerCol}><h4>Company</h4><a href="#about">About Us</a><a href="#contact">Contact Sales</a><a href="mailto:titbeattechsolutions@gmail.com">Support</a><a href="mailto:titbeattechsolutions@gmail.com?subject=Partnership%20Inquiry">Partners &amp; Affiliates</a><a href="mailto:titbeattechsolutions@gmail.com?subject=Careers%20Inquiry">Careers</a></div>
          <div className={styles.footerCol}><h4>Legal</h4><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms of Service</Link><Link href="/ndpr-compliance">NDPR Compliance</Link></div>
        </div>
        <div className={styles.footerBottom}>
          <p>&copy; {new Date().getFullYear()} Titbeat Techsolutions. All rights reserved.</p>
          <div className={styles.footerBadges}><span>99.9% Uptime SLA</span><span>256-bit SSL Encrypted</span></div>
        </div>
      </footer>

      {/* WHATSAPP FLOAT */}
      <a className={styles.waFloat} href="https://wa.me/2349049524320" target="_blank" rel="noreferrer" title="Chat on WhatsApp" aria-label="Chat on WhatsApp">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width="30" height="30" fill="#fff">
          <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zM223.9 414.7c-33 0-65.3-8.9-93.5-25.7l-6.7-4-69.5 18.2 18.6-67.8-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.4-186.6 184.4zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
        </svg>
      </a>

      <CheckoutModal key={checkoutPlan ?? 'closed'} plan={checkoutPlan} isAnnual={isAnnual} onClose={() => setCheckoutPlan(null)} />
    </>
  );
}

function ContactSection() {
  const [topic, setTopic] = useState<string>('School Onboarding');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<'whatsapp' | 'email'>('whatsapp');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (channel === 'whatsapp') {
      const text = `Hello TitbeatTechsolutions Support,\n\nI have an inquiry regarding: *${topic}*\n*Name/School:* ${name.trim() || 'Not provided'}\n*Email/Phone:* ${email.trim() || 'Not provided'}\n\n*Message:*\n${message.trim() || 'I would like to learn more about your K-12 school management software.'}`;
      window.open(`https://wa.me/2349049524320?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    } else {
      const subject = `[${topic}] Inquiry from ${name.trim() || 'School Admin'}`;
      const bodyText = `Hello TitbeatTechsolutions Support,\n\nI have an inquiry regarding: ${topic}\nName/School: ${name.trim() || 'Not provided'}\nEmail/Phone: ${email.trim() || 'Not provided'}\n\nMessage:\n${message.trim() || 'I would like to learn more about your K-12 school management software.'}`;

      const mailtoUrl = `mailto:titbeattechsolutions@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      window.location.href = mailtoUrl;
    }
  };

  const topics = ['School Onboarding', 'Custom Demo & Pricing', 'Technical Support', 'Billing Inquiry'];

  return (
    <section className={styles.contactSection} id="contact">
      <div className={styles.contactContainer}>
        {/* LEFT COLUMN */}
        <div className={styles.contactLeft}>
          <div className={styles.contactBadge}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="16" height="12">
                <path fill="#008751" d="M0 0h640v480H0z"/>
                <path fill="#fff" d="M213.3 0h213.4v480H213.3z"/>
              </svg>
              Titbeat SchoolPro Support Team
            </span>
          </div>
          <h2>Talk to Our School Onboarding Specialists</h2>
          <p>
            Whether you are a school owner wanting a personalized demo, an administrator needing roll-call assistance, or a parent inquiry—our local technical specialists are ready to help you succeed.
          </p>

          <div className={styles.contactChannels}>
            {/* WhatsApp Row */}
            <a href="https://wa.me/2349049524320" target="_blank" rel="noopener noreferrer" className={styles.channelRow}>
              <div className={styles.channelIcon} style={{ background: 'rgba(37,211,102,0.12)', color: '#25D366' }}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width="24" height="24" fill="currentColor">
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zM223.9 414.7c-33 0-65.3-8.9-93.5-25.7l-6.7-4-69.5 18.2 18.6-67.8-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.4-186.6 184.4zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
                </svg>
              </div>
              <div className={styles.channelInfo}>
                <h4>
                  WhatsApp Live Chat <span className={styles.pulseGreen} title="Live & Online" />
                </h4>
                <p>Instant live chat support & step-by-step onboarding guidance directly from our Nigerian specialists.</p>
                <div className={styles.channelActionText}>+234 904 952 4320 ↗</div>
              </div>
            </a>

            {/* Email Row */}
            <a href="mailto:titbeattechsolutions@gmail.com" className={styles.channelRow}>
              <div className={styles.channelIcon} style={{ background: 'rgba(68,114,196,0.12)', color: 'var(--primary)' }}>
                <svg viewBox="0 0 512 512" fill="currentColor" width="24" height="24">
                  <path d="M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z" />
                </svg>
              </div>
              <div className={styles.channelInfo}>
                <h4>Direct Billing & Support Email</h4>
                <p>Have invoicing inquiries, formal school proposals, or technical questions? We reply within 2 hours.</p>
                <div className={styles.channelActionText}>titbeattechsolutions@gmail.com ↗</div>
              </div>
            </a>

            {/* Support Hours Row */}
            <div className={styles.channelRow} style={{ cursor: 'default' }}>
              <div className={styles.channelIcon} style={{ background: 'rgba(237,125,49,0.12)', color: 'var(--orange)' }}>
                <svg viewBox="0 0 512 512" fill="currentColor" width="24" height="24">
                  <path d="M256 0a256 256 0 1 1 0 512A256 256 0 1 1 256 0zM232 120V256c0 8 4 15.5 10.7 20l96 64c11 7.4 25.9 4.4 33.3-6.7s4.4-25.9-6.7-33.3L280 243.2V120c0-13.3-10.7-24-24-24s-24 10.7-24 24z" />
                </svg>
              </div>
              <div className={styles.channelInfo}>
                <h4>Support & Office Hours</h4>
                <p>Our dedicated technical assistance and onboarding team is online Monday through Friday.</p>
                <div className={styles.channelActionText} style={{ color: 'var(--text)' }}>8:00 AM – 6:00 PM WAT (Nigeria Time)</div>
              </div>
            </div>

            {/* Socials Row */}
            <div id="community-socials" className={styles.socialsRow}>
              <span className={styles.socialsLabel}>Follow Our Community:</span>
              <a href="https://web.facebook.com/profile.php?id=61591661423267" target="_blank" rel="noopener noreferrer" className={styles.socialBadge}>
                <svg viewBox="0 0 320 512" fill="currentColor" width="14" height="14">
                  <path d="M279.1 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.4 0 225.4 0c-73.22 0-121.1 44.38-121.1 124.7v70.62H22.89V288h81.39v224h100.2V288z" />
                </svg>
                <span>Facebook</span>
              </a>
              <a href="https://www.linkedin.com/company/titbeattechsolutions/" target="_blank" rel="noopener noreferrer" className={styles.socialBadge}>
                <svg viewBox="0 0 448 512" fill="currentColor" width="14" height="14">
                  <path d="M100.3 448H7.4V148.9h92.9zM53.8 108.1C24.1 108.1 0 83.5 0 53.8a53.8 53.8 0 0 1 107.6 0c0 29.7-24.1 54.3-53.8 54.3zM447.9 448h-92.7V302.4c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7V448h-92.8V148.9h89.1v40.8h1.3c12.4-23.5 42.7-48.3 87.9-48.3 94 0 111.3 61.9 111.3 142.3V448z" />
                </svg>
                <span>LinkedIn</span>
              </a>
              <a href="https://www.tiktok.com/@titbeattechsolution" target="_blank" rel="noopener noreferrer" className={styles.socialBadge}>
                <svg viewBox="0 0 448 512" fill="currentColor" width="14" height="14">
                  <path d="M448 209.9a210.1 210.1 0 0 1 -122.8-39.3V349.4A162.6 162.6 0 1 1 185 188.3V278.2a74.6 74.6 0 1 0 52.2 71.2V0l88 0a121.2 121.2 0 0 0 1.9 22.2h0A122.2 122.2 0 0 0 381 102.4a121.4 121.4 0 0 0 67 20.1z" />
                </svg>
                <span>TikTok</span>
              </a>
              <a href="https://www.youtube.com/@TitbeatTechSolutions" target="_blank" rel="noopener noreferrer" className={styles.socialBadge}>
                <svg viewBox="0 0 576 512" fill="currentColor" width="14" height="14">
                  <path d="M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z" />
                </svg>
                <span>YouTube</span>
              </a>
              <a href="https://www.instagram.com/titbeattech/" target="_blank" rel="noopener noreferrer" className={styles.socialBadge}>
                <svg viewBox="0 0 448 512" fill="currentColor" width="14" height="14">
                  <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
                </svg>
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: INQUIRY FORM CARD */}
        <div className={styles.inquiryCard}>
          <div className={styles.inquiryCardBar} />
          <div className={styles.inquiryHeader}>
            <h3>Interactive Inquiry Generator</h3>
            <p>Send a pre-formatted inquiry directly to our sales & onboarding team.</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className={styles.formGroup}>
              <label>1. What can we help your school with?</label>
              <div className={styles.topicsGrid}>
                {topics.map((t) => (
                  <button
                    type="button"
                    key={t}
                    className={`${styles.topicPill} ${topic === t ? styles.topicPillActive : ''}`}
                    onClick={() => setTopic(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="inquiry-name">2. Your Name & School Name</label>
              <input
                id="inquiry-name"
                type="text"
                className={styles.formInput}
                placeholder="e.g. Mr. Adebayo / Greenfield Academy Lagos"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="inquiry-email">3. Your Email or Phone Number</label>
              <input
                id="inquiry-email"
                type="text"
                className={styles.formInput}
                placeholder="e.g. adebayo@greenfield.edu.ng or 08012345678"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="inquiry-message">4. Message / Questions (Optional)</label>
              <textarea
                id="inquiry-message"
                className={styles.formTextarea}
                placeholder="Tell us about your school size, current challenges, or specific features you need..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div className={styles.submitRow}>
              <div className={styles.channelSwitch}>
                <button
                  type="button"
                  className={`${styles.switchBtn} ${channel === 'whatsapp' ? styles.switchBtnActive : ''}`}
                  onClick={() => setChannel('whatsapp')}
                >
                  ⚡ Send via WhatsApp (Instant)
                </button>
                <button
                  type="button"
                  className={`${styles.switchBtn} ${channel === 'email' ? styles.switchBtnActive : ''}`}
                  onClick={() => setChannel('email')}
                >
                  📧 Send via Email Client
                </button>
              </div>

              {channel === 'whatsapp' ? (
                <button type="submit" className={styles.submitBtnWa}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width="18" height="18" fill="currentColor">
                    <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zM223.9 414.7c-33 0-65.3-8.9-93.5-25.7l-6.7-4-69.5 18.2 18.6-67.8-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.4-186.6 184.4zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
                  </svg>
                  <span>Launch WhatsApp Live Chat Now ↗</span>
                </button>
              ) : (
                <button type="submit" className={styles.submitBtnEmail}>
                  <svg viewBox="0 0 512 512" fill="currentColor" width="18" height="18">
                    <path d="M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z" />
                  </svg>
                  <span>Draft Email in Mail Client ↗</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`${styles.faqItem} ${open ? styles.faqItemOpen : ''}`}>
      <button type="button" aria-expanded={open} className={styles.faqQ} onClick={() => setOpen(o => !o)}>
        {q}<span className={styles.faqToggleIcon} aria-hidden="true">+</span>
      </button>
      {open && <div className={styles.faqA}><p>{a}</p></div>}
    </div>
  );
}
