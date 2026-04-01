<template>
    <div class="safeText">
        <NavBar title="Terms and Conditions"></NavBar>

        <homeHeader :merchantDetail="merchantDetail" :url="homeImage" />

        <div class="content">
            <div class="title">Terms and Conditions</div>
            <div class="text">Last updated: Jan 18, 2024</div>
            <div class="title">Interpretation and Definitions</div>
            <div class="title">Interpretation</div>
            <div class="text">
                <div>The words of which the initial letter is capitalized have meanings defined under the following conditions.</div>
                <div>The following definitions shall have the same meaning regardless of whether they appear in singular or in plural.</div>
            </div>
            <div class="title">Definitions</div>
            <div class="text">
                <div>For the purposes of these Terms and Conditions:</div>
                <div>Application means the software program provided by the Company downloaded by You on any electronic device, named FrontEats</div>
                <div>
                    Application Store means the digital distribution service operated and developed by Apple Inc. (Apple App Store) or Google Inc. (Google Play Store) in which the Application has been
                    downloaded.
                </div>
                <div>
                    Affiliate means an entity that controls, is controlled by or is under common control with a party, where "control" means ownership of 50% or more of the shares, equity interest or
                    other securities entitled to vote for election of directors or other managing authority.
                </div>
                <div>Account means a unique account created for You to access our Service or parts of our Service.</div>
                <div>Company (referred to as either "the Company", "We", "Us" or "Our" in this Agreement) refers to FRONT 2845 Clearview Pl Atlanta, GA 30340</div>
                <div>Country refers to: FRONT, United States</div>
                <div>Device means any device that can access the Service such as a computer, a cellphone or a digital tablet.</div>
                <div>Feedback means feedback, innovations or suggestions sent by You regarding the attributes, performance or features of our Service.</div>
                <div>Food refers to the menu items offered by restaurant partner on the Service.</div>
                <div>Orders mean a request by You to purchase food from our restaurant partners.</div>
                <div>Service refers to the Application or the Website or both.</div>
                <div>
                    Terms and Conditions (also referred as "Terms") mean these Terms and Conditions that form the entire agreement between You and the Company regarding the use of the Service.
                </div>
                <div>
                    Third-party Social Media Service means any services or content (including data, information, products or services) provided by a third-party that may be displayed, included or made
                    available by the Service.
                </div>
                <div>Website refers to FrontEats, accessible from {{ url }}</div>
                <div>
                    You means the individual accessing or using the Service, or the company, or other legal entity on behalf of which such individual is accessing or using the Service, as applicable.
                </div>
            </div>
            <div class="title">Acknowledgment</div>
            <div class="text">
                <div>
                    These are the Terms and Conditions governing the use of this Service and the agreement that operates between You and the Company. These Terms and Conditions set out the rights and
                    obligations of all users regarding the use of the Service.
                </div>
                <div>
                    Your access to and use of the Service is conditioned on Your acceptance of and compliance with these Terms and Conditions. These Terms and Conditions apply to all visitors, users
                    and others who access or use the Service.
                </div>
                <div>
                    By accessing or using the Service You agree to be bound by these Terms and Conditions. If You disagree with any part of these Terms and Conditions then You may not access the
                    Service.
                </div>
                <div>You represent that you are over the age of 18. The Company does not permit those under 18 to use the Service.</div>
                <div>
                    Your access to and use of the Service is also conditioned on Your acceptance of and compliance with the Privacy Policy of the Company. Our Privacy Policy describes Our policies and
                    procedures on the collection, use and disclosure of Your personal information when You use the Application or the Website and tells You about Your privacy rights and how the law
                    protects You. Please read Our Privacy Policy carefully before using Our Service.
                </div>
            </div>
            <div class="title">Placing Orders for Food</div>
            <div class="text">By placing an Order for Food through the Service, You warrant that You are legally capable of entering into binding contracts.</div>
            <div class="title">Your Information</div>
            <div class="text">
                <div>
                    If You wish to place an Order for Food available on the Service, You may be asked to supply certain information relevant to Your Order including, without limitation, Your name,
                    Your email, Your phone number, Your credit card number, the expiration date of Your credit card, Your billing address, and Your delivery address.
                </div>
                <div>
                    You represent and warrant that: (i) You have the legal right to use any credit or debit card(s) or other payment method(s) in connection with any Order; and that (ii) the
                    information You supply to us is true, correct and complete.
                </div>
                <div>
                    By submitting such information, You grant us the right to provide the information to payment processing third parties for purposes of facilitating the completion of Your Order.
                </div>
            </div>
            <div class="title">Order Cancellation</div>
            <div class="text">
                <div>We reserve the right to refuse or cancel Your Order at any time for certain reasons including but not limited to:</div>
                <div>Food availability</div>
                <div>Errors in the description or prices for Food</div>
                <div>Errors in Your Order</div>
                <div>We reserve the right to refuse or cancel Your Order if fraud or an unauthorized or illegal transaction is suspected.</div>
            </div>
            <div class="title">Availability, Errors and Inaccuracies</div>
            <div class="text">
                <div>
                    We are constantly updating Our offerings of menu items on the Service. The Food available on Our Service may be mispriced, described inaccurately, or unavailable, and We may
                    experience delays in updating information regarding our menu items on the Service and in Our advertising on other websites.
                </div>
                <div>
                    We cannot and do not guarantee the accuracy or completeness of any information, including prices, product images, specifications, availability, and services. We reserve the right
                    to change or update information and to correct errors, inaccuracies, or omissions at any time without prior notice.
                </div>
            </div>
            <div class="title">Prices Policy</div>
            <div class="text">
                <div>The Company reserves the right to revise its prices at any time prior to accepting an Order.</div>
                <div>
                    The prices quoted may be revised by the Company subsequent to accepting an Order in the event of any occurrence affecting delivery caused by government action, variation in customs
                    duties, increased shipping charges, higher foreign exchange costs and any other matter beyond the control of the Company. In that event, You will have the right to cancel Your
                    Order.
                </div>
            </div>
            <div class="title">Payments</div>
            <div class="text">
                <div>
                    All menu items purchased are subject to a one-time payment. Payment can be made through various payment methods we have available, such as Visa, MasterCard, Affinity Card, American
                    Express cards, Apple Pay, or in-store payment options.
                </div>
                <div>
                    Payment cards (credit cards or debit cards) are subject to validation checks and authorization by Your card issuer. If we do not receive the required authorization, We will not be
                    liable for any delay or non-delivery of Your Order.
                </div>
                <div>
                    No Refunds. Charges paid are final and non-refundable. The Company has no obligation to provide refunds or credits, but may grant them, in each case in Company's sole discretion.
                </div>
            </div>
            <div class="title">User Accounts</div>
            <div class="text">
                <div>
                    When You create an account with Us, You must provide Us information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which
                    may result in immediate termination of Your account on Our Service.
                </div>
                <div>
                    You are responsible for safeguarding the password that You use to access the Service and for any activities or actions under Your password, whether Your password is with Our
                    Service or a Third-Party Social Media Service.
                </div>
                <div>
                    You agree not to disclose Your password to any third party. You must notify Us immediately upon becoming aware of any breach of security or unauthorized use of Your account.
                </div>
                <div>
                    You may not use as a username the name of another person or entity or that is not lawfully available for use, a name or trademark that is subject to any rights of another person or
                    entity other than You without appropriate authorization, or a name that is otherwise offensive, vulgar or obscene.
                </div>
            </div>
            <div class="title">Intellectual Property</div>
            <div class="text">
                <div>
                    The Service and its original content (excluding Content provided by You or other users), features and functionality are and will remain the exclusive property of the Company and
                    its licensors.
                </div>
                <div>The Service is protected by copyright, trademark, and other laws of both the Country and foreign countries.</div>
                <div>Our trademarks and trade dress may not be used in connection with any product or service without the prior written consent of the Company.</div>
            </div>
            <div class="title">Your Feedback to Us</div>
            <div class="text">
                You assign all rights, title and interest in any Feedback You provide the Company. If for any reason such assignment is ineffective, You agree to grant the Company a non-exclusive,
                perpetual, irrevocable, royalty free, worldwide right and license to use, reproduce, disclose, sub-license, distribute, modify and exploit such Feedback without restriction.
            </div>
            <div class="title">Links to Other Websites</div>
            <div class="text">
                <div>Our Service may contain links to third-party web sites or services that are not owned or controlled by the Company.</div>
                <div>
                    The Company has no control over, and assumes no responsibility for, the content, privacy policies, or practices of any third party web sites or services. You further acknowledge
                    and agree that the Company shall not be responsible or liable, directly or indirectly, for any damage or loss caused or alleged to be caused by or in connection with the use of or
                    reliance on any such content, menu items or services available on or through any such web sites or services.
                </div>
                <div>We strongly advise You to read the terms and conditions and privacy policies of any third-party web sites or services that You visit.</div>
            </div>
            <div class="title">Termination</div>
            <div class="text">
                <div>
                    We may terminate or suspend Your Account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if You breach these Terms and
                    Conditions.
                </div>
                <div>Upon termination, Your right to use the Service will cease immediately. If You wish to terminate Your Account, You may simply discontinue using the Service.</div>
            </div>
            <div class="title">Limitation of Liability</div>
            <div class="text">
                <div>
                    Notwithstanding any damages that You might incur, the entire liability of the Company and any of its suppliers under any provision of this Terms and Your exclusive remedy for all
                    of the foregoing shall be limited to the amount actually paid by You through the Service or 100 USD if You haven't purchased anything through the Service.
                </div>
                <div>
                    To the maximum extent permitted by applicable law, in no event shall the Company or its suppliers be liable for any special, incidental, indirect, or consequential damages
                    whatsoever (including, but not limited to, damages for loss of profits, loss of data or other information, for business interruption, for personal injury, loss of privacy arising
                    out of or in any way related to the use of or inability to use the Service, third-party software and/or third-party hardware used with the Service, or otherwise in connection with
                    any provision of this Terms), even if the Company or any supplier has been advised of the possibility of such damages and even if the remedy fails of its essential purpose.
                </div>
                <div>
                    Some states do not allow the exclusion of implied warranties or limitation of liability for incidental or consequential damages, which means that some of the above limitations may
                    not apply. In these states, each party's liability will be limited to the greatest extent permitted by law.
                </div>
            </div>
            <div class="title">"AS IS" and "AS AVAILABLE" Disclaimer</div>
            <div class="text">
                <div>
                    The Service is provided to You "AS IS" and "AS AVAILABLE" and with all faults and defects without warranty of any kind. To the maximum extent permitted under applicable law, the
                    Company, on its own behalf and on behalf of its Affiliates and its and their respective licensors and service providers, expressly disclaims all warranties, whether express,
                    implied, statutory or otherwise, with respect to the Service, including all implied warranties of merchantability, fitness for a particular purpose, title and non-infringement, and
                    warranties that may arise out of course of dealing, course of performance, usage or trade practice. Without limitation to the foregoing, the Company provides no warranty or
                    undertaking, and makes no representation of any kind that the Service will meet Your requirements, achieve any intended results, be compatible or work with any other software,
                    applications, systems or services, operate without interruption, meet any performance or reliability standards or be error free or that any errors or defects can or will be
                    corrected.
                </div>
                <div>
                    Without limiting the foregoing, neither the Company nor any of the company's provider makes any representation or warranty of any kind, express or implied: (i) as to the operation
                    or availability of the Service, or the information, content, and materials or products included thereon; (ii) that the Service will be uninterrupted or error-free; (iii) as to the
                    accuracy, reliability, or currency of any information or content provided through the Service; or (iv) that the Service, its servers, the content, or e-mails sent from or on behalf
                    of the Company are free of viruses, scripts, trojan horses, worms, malware, timebombs or other harmful components.
                </div>
                <div>
                    Some jurisdictions do not allow the exclusion of certain types of warranties or limitations on applicable statutory rights of a consumer, so some or all of the above exclusions and
                    limitations may not apply to You. But in such a case the exclusions and limitations set forth in this section shall be applied to the greatest extent enforceable under applicable
                    law.
                </div>
            </div>
            <div class="title">Governing Law</div>
            <div class="text">
                The laws of the Country, excluding its conflicts of law rules, shall govern this Terms and Your use of the Service. Your use of the Application may also be subject to other local,
                state, national, or international laws.
            </div>
            <div class="title">Disputes Resolution</div>
            <div class="text">If You have any concern or dispute about the Service, You agree to first try to resolve the dispute informally by contacting the Company.</div>
            <div class="title">Severability and Waiver</div>
            <div class="title">Severability</div>
            <div class="text">
                If any provision of these Terms is held to be unenforceable or invalid, such provision will be changed and interpreted to accomplish the objectives of such provision to the greatest
                extent possible under applicable law and the remaining provisions will continue in full force and effect.
            </div>
            <div class="title">Waiver</div>
            <div class="text">
                Except as provided herein, the failure to exercise a right or to require performance of an obligation under this Terms shall not effect a party's ability to exercise such right or
                require such performance at any time thereafter nor shall be the waiver of a breach constitute a waiver of any subsequent breach.
            </div>
            <div class="title">Translation Interpretation</div>
            <div class="text">
                These Terms and Conditions may have been translated if We have made them available to You on our Service. You agree that the original English text shall prevail in the case of a
                dispute.
            </div>
            <div class="title">Changes to These Terms and Conditions</div>
            <div class="text">
                <div>
                    We reserve the right, at Our sole discretion, to modify or replace these Terms at any time. If a revision is material We will make reasonable efforts to provide at least 30 days'
                    notice prior to any new terms taking effect. What constitutes a material change will be determined at Our sole discretion.
                </div>
                <div>
                    By continuing to access or use Our Service after those revisions become effective, You agree to be bound by the revised terms. If You do not agree to the new terms, in whole or in
                    part, please stop using the website and the Service.
                </div>
            </div>
            <div class="title">Contact Us</div>
            <div class="text">
                <div>If you have any questions about these Terms and Conditions, You can contact us:</div>
                <div>
                    By visiting this page on our website:
                    <span>{{ url }}</span>
                </div>
            </div>
            <div class="title">Privacy Policy</div>
            <div class="text">
                <div>Last updated: July 01, 2020</div>
                <div>
                    This Privacy Policy describes Our policies and procedures on the collection, use and disclosure of Your information when You use the Service and tells You about Your privacy rights
                    and how the law protects You.
                </div>
                <div>
                    We use Your Personal data to provide and improve the Service. By using the Service, You agree to the collection and use of information in accordance with this Privacy Policy.
                </div>
            </div>
            <div class="title">Interpretation and Definitions</div>
            <div class="title">Interpretation</div>
            <div class="text">
                The words of which the initial letter is capitalized have meanings defined under the following conditions. The following definitions shall have the same meaning regardless of whether
                they appear in singular or in plural.
            </div>
            <div class="title">Definitions</div>
            <div class="text">
                <div>For the purposes of this Privacy Policy:</div>
                <div>
                    You means the individual accessing or using the Service, or the company, or other legal entity on behalf of which such individual is accessing or using the Service, as applicable.
                </div>
                <div>Company (referred to as either "the Company", "We", "Us" or "Our" in this Agreement) refers to FRONT 2845 Clearview Pl Atlanta, GA 30340.</div>
                <div>Application means the software program provided by the Company downloaded by You on any electronic device, named FrontEats</div>
                <div>
                    Affiliate means an entity that controls, is controlled by or is under common control with a party, where "control" means ownership of 50% or more of the shares, equity interest or
                    other securities entitled to vote for election of directors or other managing authority.
                </div>
                <div>Account means a unique account created for You to access our Service or parts of our Service.</div>
                <div>
                    Website refers to FrontEats, accessible from
                    <span>{{ url }}</span>
                </div>
                <div>Service refers to the Application or the Website or both.</div>
                <div>Country refers to: FRONT, United States</div>
                <div>
                    Service Provider means any natural or legal person who processes the data on behalf of the Company. It refers to third-party companies or individuals employed by the Company to
                    facilitate the Service, to provide the Service on behalf of the Company, to perform services related to the Service or to assist the Company in analyzing how the Service is used.
                </div>
                <div>Third-party Social Media Service refers to any website or any social network website through which a User can log in or create an account to use the Service.</div>
                <div>Personal Data is any information that relates to an identified or identifiable individual.</div>
                <div>
                    For the purposes of the CCPA, Personal Data means any information that identifies, relates to, describes or is capable of being associated with, or could reasonably be linked,
                    directly or indirectly, with You.
                </div>
                <div>
                    Cookies are small files that are placed on Your computer, mobile device or any other device by a website, containing the details of Your browsing history on that website among its
                    many uses.
                </div>
                <div>Device means any device that can access the Service such as a computer, a cellphone or a digital tablet.</div>
                <div>
                    Usage Data refers to data collected automatically, either generated by the use of the Service or from the Service infrastructure itself (for example, the duration of a page visit).
                </div>
                <div>
                    Do Not Track (DNT) is a concept that has been promoted by US regulatory authorities, in particular the U.S. Federal Trade Commission (FTC), for the Internet industry to develop and
                    implement a mechanism for allowing internet users to control the tracking of their online activities across websites.
                </div>
                <div>
                    Business, for the purpose of the CCPA (California Consumer Privacy Act), refers to the Company as the legal entity that collects Consumers' personal information and determines the
                    purposes and means of the processing of Consumers' personal information, or on behalf of which such information is collected and that alone, or jointly with others, determines the
                    purposes and means of the processing of consumers' personal information, that does business in the State of California.
                </div>
                <div>
                    Consumer, for the purpose of the CCPA (California Consumer Privacy Act), means a natural person who is a California resident. A resident, as defined in the law, includes (1) every
                    individual who is in the USA for other than a temporary or transitory purpose, and (2) every individual who is domiciled in the USA who is outside the USA for a temporary or
                    transitory purpose.
                </div>
                <div>
                    Sale, for the purpose of the CCPA (California Consumer Privacy Act), means selling, renting, releasing, disclosing, disseminating, making available, transferring, or otherwise
                    communicating orally, in writing, or by electronic or other means, a Consumer's Personal information to another business or a third party for monetary or other valuable
                    consideration.
                </div>
            </div>
            <div class="title">Collecting and Using Your Personal Data</div>
            <div class="title">Types of Data Collected</div>
            <div class="title">Personal Data</div>
            <div class="text">
                <div>
                    While using Our Service, We may ask You to provide Us with certain personally identifiable information that can be used to contact or identify You. Personally identifiable
                    information may include, but is not limited to:
                </div>
                <div>Email address</div>
                <div>First name and last name</div>
                <div>Phone number</div>
                <div>Address, State, Province, ZIP/Postal code, City</div>
                <div>Usage Data</div>
            </div>
            <div class="title">Usage Data</div>
            <div class="text">
                <div>Usage Data is collected automatically when using the Service.</div>
                <div>
                    Usage Data may include information such as Your Device's Internet Protocol address (e.g. IP address), browser type, browser version, the pages of our Service that You visit, the
                    time and date of Your visit, the time spent on those pages, unique device identifiers and other diagnostic data.
                </div>
                <div>
                    When You access the Service by or through a mobile device, We may collect certain information automatically, including, but not limited to, the type of mobile device You use, Your
                    mobile device unique ID, the IP address of Your mobile device, Your mobile operating system, the type of mobile Internet browser You use, unique device identifiers and other
                    diagnostic data.
                </div>
                <div>We may also collect information that Your browser sends whenever You visit our Service or when You access the Service by or through a mobile device.</div>
            </div>
            <div class="title">Information Collected while Using the Application</div>
            <div class="text">
                <div>While using Our Application, in order to provide features of Our Application, We may collect, with your prior permission:</div>
                <div>Information regarding your location</div>
                <div>
                    We use this information to provide features of Our Service, to improve and customize Our Service. The information may be uploaded to the Company's servers and/or a Service
                    Provider's server or it be simply stored on Your device.
                </div>
                <div>You can enable or disable access to this information at any time, through Your Device settings.</div>
            </div>
            <div class="title">Tracking Technologies and Cookies</div>
            <div class="text">
                <div>
                    We use Cookies and similar tracking technologies to track the activity on Our Service and store certain information. Tracking technologies used are beacons, tags, and scripts to
                    collect and track information and to improve and analyze Our Service.
                </div>
                <div>
                    You can instruct Your browser to refuse all Cookies or to indicate when a Cookie is being sent. However, if You do not accept Cookies, You may not be able to use some parts of our
                    Service.
                </div>
                <div>
                    Cookies can be "Persistent" or "Session" Cookies. Persistent Cookies remain on your personal computer or mobile device when You go offline, while Session Cookies are deleted as
                    soon as You close your web browser. Learn more about cookies: All About Cookies.
                </div>
                <div>We use both session and persistent Cookies for the purposes set out below:</div>
                <div>Necessary / Essential Cookies</div>
                <div>Type: Session Cookies</div>
                <div>Administered by: Us</div>
                <div>
                    Purpose: These Cookies are essential to provide You with services available through the Website and to enable You to use some of its features. They help to authenticate users and
                    prevent fraudulent use of user accounts. Without these Cookies, the services that You have asked for cannot be provided, and We only use these Cookies to provide You with those
                    services.
                </div>
                <div>Cookies Policy / Notice Acceptance Cookies</div>
                <div>Type: Persistent Cookies</div>
                <div>Administered by: Us</div>
                <div>Purpose: These Cookies identify if users have accepted the use of cookies on the Website.</div>
                <div>Functionality Cookies</div>
                <div>Type: Persistent Cookies</div>
                <div>Administered by: Us</div>
                <div>
                    Purpose: These Cookies allow us to remember choices You make when You use the Website, such as remembering your login details or language preference. The purpose of these Cookies
                    is to provide You with a more personal experience and to avoid You having to re-enter your preferences every time You use the Website.
                </div>
                <div>Tracking and Performance Cookies</div>
                <div>Type: Persistent Cookies</div>
                <div>Administered by: Third-Parties</div>
                <div>
                    Purpose: These Cookies are used to track information about traffic to the Website and how users use the Website. The information gathered via these Cookies may directly or
                    indirectly identify you as an individual visitor. This is because the information collected is typically linked to a pseudonymous identifier associated with the device you use to
                    access the Website. We may also use these Cookies to test new advertisements, pages, features or new functionality of the Website to see how our users react to them.
                </div>
                <div>For more information about the cookies we use and your choices regarding cookies, please visit our Cookies Policy or the Cookies section of our Privacy Policy.</div>
            </div>
            <div class="title">Use of Your Personal Data</div>
            <div class="text">
                <div>The Company may use Personal Data for the following purposes:</div>
                <div>To provide and maintain our Service, including to monitor the usage of our Service.</div>
                <div>
                    To manage Your Account: to manage Your registration as a user of the Service. The Personal Data You provide can give You access to different functionalities of the Service that are
                    available to You as a registered user.
                </div>
                <div>
                    For the performance of a contract: the development, compliance and undertaking of the purchase contract for the products, items or services You have purchased or of any other
                    contract with Us through the Service.
                </div>
                <div>
                    To contact You: To contact You by email, telephone calls, SMS, or other equivalent forms of electronic communication, such as a mobile application's push notifications regarding
                    updates or informative communications related to the functionalities, products or contracted services, including the security updates, when necessary or reasonable for their
                    implementation.
                </div>
                <div>
                    To provide You with news, special offers and general information about other menu items, services and events which we offer that are similar to those that you have already
                    purchased or enquired about unless You have opted not to receive such information.
                </div>
                <div>To manage Your requests: To attend and manage Your requests to Us.</div>
                <div>We may share your personal information in the following situations:</div>
                <div>
                    With Service Providers: We may share Your personal information with Service Providers to monitor and analyze the use of our Service, for payment processing, to contact You.
                </div>
                <div>
                    For Business transfers: We may share or transfer Your personal information in connection with, or during negotiations of, any merger, sale of Company assets, financing, or
                    acquisition of all or a portion of our business to another company.
                </div>
                <div>
                    With Affiliates: We may share Your information with Our affiliates, in which case we will require those affiliates to honor this Privacy Policy. Affiliates include Our parent
                    company and any other subsidiaries, joint venture partners or other companies that We control or that are under common control with Us.
                </div>
                <div>With Business partners: We may share Your information with Our business partners to offer You certain products, services or promotions.</div>
                <div>
                    With other users: when You share personal information or otherwise interact in the public areas with other users, such information may be viewed by all users and may be publicly
                    distributed outside. If You interact with other users or register through a Third-Party Social Media Service, Your contacts on the Third-Party Social Media Service may see Your
                    name, profile, pictures and description of Your activity. Similarly, other users will be able to view descriptions of Your activity, communicate with You and view Your profile.
                </div>
            </div>
            <div class="title">Retention of Your Personal Data</div>
            <div class="text">
                <div>
                    The Company will retain Your Personal Data only for as long as is necessary for the purposes set out in this Privacy Policy. We will retain and use Your Personal Data to the extent
                    necessary to comply with our legal obligations (for example, if we are required to retain your data to comply with applicable laws), resolve disputes, and enforce our legal
                    agreements and policies.
                </div>
                <div>
                    The Company will also retain Usage Data for internal analysis purposes. Usage Data is generally retained for a shorter period of time, except when this data is used to strengthen
                    the security or to improve the functionality of Our Service, or We are legally obligated to retain this data for longer time periods.
                </div>
            </div>
            <div class="title">Transfer of Your Personal Data</div>
            <div class="text">
                <div>
                    Your information, including Personal Data, is processed at the Company's operating offices and in any other places where the parties involved in the processing are located. It
                    means that this information may be transferred to — and maintained on — computers located outside of Your state, province, country or other governmental jurisdiction where the data
                    protection laws may differ than those from Your jurisdiction.
                </div>
                <div>Your consent to this Privacy Policy followed by Your submission of such information represents Your agreement to that transfer.</div>
                <div>
                    The Company will take all steps reasonably necessary to ensure that Your data is treated securely and in accordance with this Privacy Policy and no transfer of Your Personal Data
                    will take place to an organization or a country unless there are adequate controls in place including the security of Your data and other personal information.
                </div>
            </div>
            <div class="title">Disclosure of Your Personal Data</div>
            <div class="title">Business Transactions</div>
            <div class="text">
                <div>
                    If the Company is involved in a merger, acquisition or asset sale, Your Personal Data may be transferred. We will provide notice before Your Personal Data is transferred and
                    becomes subject to a different Privacy Policy.
                </div>
            </div>
            <div class="title">Law enforcement</div>
            <div class="text">
                Under certain circumstances, the Company may be required to disclose Your Personal Data if required to do so by law or in response to valid requests by public authorities (e.g. a court
                or a government agency).
            </div>
            <div class="title">Other legal requirements</div>
            <div class="text">
                <div>The Company may disclose Your Personal Data in the good faith belief that such action is necessary to:</div>
                <div>Comply with a legal obligation</div>
                <div>Protect and defend the rights or property of the Company</div>
                <div>Prevent or investigate possible wrongdoing in connection with the Service</div>
                <div>Protect the personal safety of Users of the Service or the public</div>
                <div>Protect against legal liability</div>
            </div>
            <div class="title">Security of Your Personal Data</div>
            <div class="text">
                The security of Your Personal Data is important to Us, but remember that no method of transmission over the Internet, or method of electronic storage is 100% secure. While We strive to
                use commercially acceptable means to protect Your Personal Data, We cannot guarantee its absolute security.
            </div>
            <div class="title">Detailed Information on the Processing of Your Personal Data</div>
            <div class="text">Service Providers have access to Your Personal Data only to perform their tasks on Our behalf and are obligated not to disclose or use it for any other purpose.</div>
            <div class="title">Analytics</div>
            <div class="text">
                <div>We may use third-party Service providers to monitor and analyze the use of our Service.</div>
                <div>Google Analytics</div>
                <div>
                    Google Analytics is a web analytics service offered by Google that tracks and reports website traffic. Google uses the data collected to track and monitor the use of our Service.
                    This data is shared with other Google services. Google may use the collected data to contextualize and personalize the ads of its own advertising network.
                </div>
                <div>
                    You can opt-out of having made your activity on the Service available to Google Analytics by installing the Google Analytics opt-out browser add-on. The add-on prevents the Google
                    Analytics JavaScript (ga.js, analytics.js and dc.js) from sharing information with Google Analytics about visits activity.
                </div>
                <div>
                    You may opt-out of certain Google Analytics features through your mobile device settings, such as your device advertising settings or by following the instructions provided by
                    Google in their Privacy Policy:
                    <span>https://policies.google.com/privacy</span>
                </div>
                <div>
                    For more information on the privacy practices of Google, please visit the Google Privacy & Terms web page:
                    <span>https://policies.google.com/privacy</span>
                </div>
                <div>Firebase</div>
                <div>Firebase is an analytics service provided by Google Inc.</div>
                <div>
                    You may opt-out of certain Firebase features through your mobile device settings, such as your device advertising settings or by following the instructions provided by Google in
                    their Privacy Policy:
                    <span>https://policies.google.com/privacy</span>
                </div>
                <div>
                    We also encourage you to review the Google's policy for safeguarding your data:
                    <span>https://support.google.com/analytics/answer/6004245</span>
                </div>
                <div>
                    For more information on what type of information Firebase collects, please visit the Google Privacy & Terms web page:
                    <span>https://policies.google.com/privacy</span>
                </div>
            </div>
            <div class="title">Email Marketing</div>
            <div class="text">
                <div>
                    We may use Your Personal Data to contact You with newsletters, marketing or promotional materials and other information that may be of interest to You. You may opt-out of receiving
                    any, or all, of these communications from Us by following the unsubscribe link or instructions provided in any email We send or by contacting Us.
                </div>
                <div>We may use Email Marketing Service Providers to manage and send emails to You.</div>
                <div>FrontEats</div>
                <div>Their Privacy Policy can be viewed at {{ url }}</div>
            </div>
            <div class="title">Payments</div>
            <div class="text">
                <div>We may provide paid products and/or services within the Service. In that case, we may use third-party services for payment processing (e.g. payment processors).</div>
                <div>
                    We will not store or collect Your payment card details. That information is provided directly to Our third-party payment processors whose use of Your personal information is
                    governed by their Privacy Policy. These payment processors adhere to the standards set by PCI-DSS as managed by the PCI Security Standards Council, which is a joint effort of
                    brands like Visa, Mastercard, American Express and Discover. PCI-DSS requirements help ensure the secure handling of payment information.
                </div>
            </div>
            <div class="title">Usage, Performance and Miscellaneous</div>
            <div class="text">
                <div>We may use third-party Service Providers to provide better improvement of our Service.</div>
                <div>Google Places</div>
                <div>Google Places is a service that returns information about places using HTTP requests. It is operated by Google</div>
                <div>Google Places service may collect information from You and from Your Device for security purposes.</div>
                <div>
                    The information gathered by Google Places is held in accordance with the Privacy Policy of Google:
                    <span>https://www.google.com/intl/en/policies/privacy/</span>
                </div>
            </div>
            <div class="title">CCPA Privacy</div>
            <div class="title">Your Rights under the CCPA</div>
            <div class="text">
                <div>Under this Privacy Policy, and by law if You are a resident of California, You have the following rights:</div>
                <div>The right to notice. You must be properly notified which categories of Personal Data are being collected and the purposes for which the Personal Data is being used.</div>
                <div>
                    The right to access / the right to request. The CCPA permits You to request and obtain from the Company information regarding the disclosure of Your Personal Data that has been
                    collected in the past 12 months by the Company or its subsidiaries to a third-party for the third party's direct marketing purposes.
                </div>
                <div>
                    The right to say no to the sale of Personal Data. You also have the right to ask the Company not to sell Your Personal Data to third parties. You can submit such a request by
                    visiting our "Do Not Sell My Personal Information" section or web page.
                </div>
                <div>The right to know about Your Personal Data. You have the right to request and obtain from the Company information regarding the disclosure of the following:</div>
                <div>The categories of Personal Data collected</div>
                <div>The sources from which the Personal Data was collected</div>
                <div>The business or commercial purpose for collecting or selling the Personal Data</div>
                <div>Categories of third parties with whom We share Personal Data</div>
                <div>The specific pieces of Personal Data we collected about You</div>
                <div>The right to delete Personal Data. You also have the right to request the deletion of Your Personal Data that have been collected in the past 12 months.</div>
                <div>The right not to be discriminated against. You have the right not to be discriminated against for exercising any of Your Consumer's rights, including by:</div>
                <div>Denying goods or services to You</div>
                <div>Charging different prices or rates for goods or services, including the use of discounts or other benefits or imposing penalties</div>
                <div>Providing a different level or quality of goods or services to You</div>
                <div>Suggesting that You will receive a different price or rate for goods or services or a different level or quality of goods or services.</div>
            </div>
            <div class="title">Exercising Your CCPA Data Protection Rights</div>
            <div class="text">
                <div>
                    In order to exercise any of Your rights under the CCPA, and if you are a California resident, You can email or call us or visit our "Do Not Sell My Personal Information" section or
                    web page.
                </div>
                <div>
                    The Company will disclose and deliver the required information free of charge within 45 days of receiving Your verifiable request. The time period to provide the required
                    information may be extended once by an additional 45 days when reasonable necessary and with prior notice.
                </div>
            </div>
            <div class="title">Do Not Sell My Personal Information</div>
            <div class="text">
                <div>
                    We do not sell personal information. However, the Service Providers we partner with (for example, our advertising partners) may use technology on the Service that "sells" personal
                    information as defined by the CCPA law.
                </div>
                <div>
                    If you wish to opt out of the use of your personal information for interest-based advertising purposes and these potential sales as defined under CCPA law, you may do so by
                    following the instructions below.
                </div>
                <div>Please note that any opt out is specific to the browser You use. You may need to opt out on every browser that you use.</div>
            </div>
            <div class="title">Website</div>
            <div class="text">
                <div>You can opt out of receiving ads that are personalized as served by our Service Providers by following our instructions presented on the Service:</div>
                <div>From Our "Cookie Consent" notice banner</div>
                <div>Or from Our "CCPA Opt-out" notice banner</div>
                <div>Or from Our "Do Not Sell My Personal Information" notice banner</div>
                <div>Or from Our "Do Not Sell My Personal Information" link</div>
                <div>
                    The opt out will place a cookie on Your computer that is unique to the browser You use to opt out. If you change browsers or delete the cookies saved by your browser, you will need
                    to opt out again.
                </div>
            </div>
            <div class="title">Mobile Devices</div>
            <div class="text">
                <div>Your mobile device may give you the ability to opt out of the use of information about the apps you use in order to serve you ads that are targeted to your interests:</div>
                <div>"Opt out of Interest-Based Ads" or "Opt out of Ads Personalization" on Android devices</div>
                <div>"Limit Ad Tracking" on iOS devices</div>
                <div>You can also stop the collection of location information from Your mobile device by changing the preferences on your mobile device.</div>
            </div>
            <div class="title">"Do Not Track" Policy as Required by California Online Privacy Protection Act (CalOPPA)</div>
            <div class="text">
                <div>Our Service does not respond to Do Not Track signals.</div>
                <div>
                    However, some third party websites do keep track of Your browsing activities. If You are visiting such websites, You can set Your preferences in Your web browser to inform websites
                    that You do not want to be tracked. You can enable or disable DNT by visiting the preferences or settings page of Your web browser.
                </div>
            </div>
            <div class="title">Your California Privacy Rights (California's Shine the Light law)</div>
            <div class="text">
                <div>
                    Under California Civil Code Section 1798 (California's Shine the Light law), California residents with an established business relationship with us can request information once a
                    year about sharing their Personal Data with third parties for the third parties' direct marketing purposes.
                </div>
                <div>
                    If you'd like to request more information under the California Shine the Light law, and if you are a California resident, You can contact Us using the contact information provided
                    below.
                </div>
            </div>
            <div class="title">California Privacy Rights for Minor Users (California Business and Professions Code Section 22581)</div>
            <div class="text">
                <div>
                    California Business and Professions Code section 22581 allow California residents under the age of 18 who are registered users of online sites, services or applications to request
                    and obtain removal of content or information they have publicly posted.
                </div>
                <div>
                    To request removal of such data, and if you are a California resident, You can contact Us using the contact information provided below, and include the email address associated
                    with Your account.
                </div>
                <div>
                    Be aware that Your request does not guarantee complete or comprehensive removal of content or information posted online and that the law may not permit or require removal in
                    certain circumstances.
                </div>
            </div>
            <div class="title">Links to Other Websites</div>
            <div class="text">
                <div>
                    Our Service may contain links to other websites that are not operated by Us. If You click on a third party link, You will be directed to that third party's site. We strongly advise
                    You to review the Privacy Policy of every site You visit.Our Service may contain links to other websites that are not operated by Us. If You click on a third party link, You will
                    be directed to that third party's site. We strongly advise You to review the Privacy Policy of every site You visit.
                </div>
                <div>We have no control over and assume no responsibility for the content, privacy policies or practices of any third party sites or services.</div>
            </div>
            <div class="title">Changes to this Privacy Policy</div>
            <div class="text">
                <div>We may update our Privacy Policy from time to time. We will notify You of any changes by posting the new Privacy Policy on this page.</div>
                <div>
                    We will let You know via email and/or a prominent notice on Our Service, prior to the change becoming effective and update the "Last updated" date at the top of this Privacy
                    Policy.
                </div>
                <div>You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.</div>
            </div>
            <div class="title">Contact Us</div>
            <div class="text">
                <div>If you have any questions about this Privacy Policy, You can contact us:</div>
                <div>By visiting this page on our website: {{ url }}</div>
            </div>
            <div class="title">Delivery / Shipping Policy</div>
            <div class="text">
                <div>Delivery orders will be delivered within 0:30 ~ 2:00 hours of the selected time. Tip can be paid ahead or in cash.</div>
            </div>

            <div class="title">Cookies Policy</div>
            <div class="text">
                <div>Last updated: July 01, 2020</div>
                <div>
                    This Cookies Policy explains what Cookies are and how We use them. You should read this policy so You can understand what type of cookies We use, or the information We collect
                    using Cookies and how that information is used.
                </div>
                <div>
                    Cookies do not typically contain any information that personally identifies a user, but personal information that we store about You may be linked to the information stored in and
                    obtained from Cookies. For further information on how We use, store and keep your personal data secure, see our Privacy Policy.
                </div>
                <div>We do not store sensitive personal information, such as mailing addresses, account passwords, etc. in the Cookies We use.</div>
            </div>
            <div class="title">Interpretation and Definitions</div>
            <div class="title">Interpretation</div>
            <div class="text">
                <div>The words of which the initial letter is capitalized have meanings defined under the following conditions.</div>
                <div>The following definitions shall have the same meaning regardless of whether they appear in singular or in plural.</div>
            </div>
            <div class="title">Definitions</div>
            <div class="text">
                <div>For the purposes of this Cookies Policy:</div>
                <div>Company (referred to as either "the Company", "We", "Us" or "Our" in this Cookies Policy) refers to ZBS 2845 Clearview Pl Atlanta, GA 30340.</div>
                <div>
                    You means the individual accessing or using the Website, or a company, or any legal entity on behalf of which such individual is accessing or using the Website, as applicable.
                </div>
                <div>
                    Cookies means small files that are placed on Your computer, mobile device or any other device by a website, containing details of your browsing history on that website among its
                    many uses.
                </div>
                <div>
                    Website refers to FrontEats, accessible from
                    <span>{{ url }}</span>
                </div>
            </div>
            <div class="title">The use of the Cookies</div>
            <div class="title">Type of Cookies We Use</div>
            <div class="text">
                <div>
                    Cookies can be "Persistent" or "Session" Cookies. Persistent Cookies remain on your personal computer or mobile device when You go offline, while Session Cookies are deleted as
                    soon as You close your web browser.
                </div>
                <div>We use both session and persistent Cookies for the purposes set out below:</div>
                <div>Necessary / Essential Cookies</div>
                <div>Type: Session Cookies</div>
                <div>Administered by: Us</div>
                <div>
                    Purpose: These Cookies are essential to provide You with services available through the Website and to enable You to use some of its features. They help to authenticate users and
                    prevent fraudulent use of user accounts. Without these Cookies, the services that You have asked for cannot be provided, and We only use these Cookies to provide You with those
                    services.
                </div>
                <div>Functionality Cookies</div>
                <div>Type: Persistent Cookies</div>
                <div>Administered by: Us</div>
                <div>
                    Purpose: These Cookies allow us to remember choices You make when You use the Website, such as remembering your login details or language preference. The purpose of these Cookies
                    is to provide You with a more personal experience and to avoid You having to re-enter your preferences every time You use the Website.
                </div>
                <div>Tracking and Performance Cookies</div>
                <div>Type: Persistent Cookies</div>
                <div>Administered by: Third-Parties</div>
                <div>
                    Purpose: These Cookies are used to track information about traffic to the Website and how users use the Website. The information gathered via these Cookies may directly or
                    indirectly identify you as an individual visitor. This is because the information collected is typically linked to a pseudonymous identifier associated with the device you use to
                    access the Website. We may also use these Cookies to test new advertisements, pages, features or new functionality of the Website to see how our users react to them.
                </div>
                <div>Social Media Cookies</div>
                <div>Type: Persistent Cookies</div>
                <div>Administered by: Third-Parties</div>
                <div>
                    Purpose: In addition to Our own Cookies, We may also use various third parties Cookies to report usage statistics of the Website, deliver advertisements on and through the Website,
                    and so on. These Cookies may be used when You share information using a social media networking websites such as Facebook, Instagram, Twitter or Google+.
                </div>
            </div>
            <div class="title">Your Choices Regarding Cookies</div>
            <div class="text">
                <div>
                    If You prefer to avoid the use of Cookies on the Website, first You must disable the use of Cookies in your browser and then delete the Cookies saved in your browser associated
                    with this website. You may use this option for preventing the use of Cookies at any time.
                </div>
                <div>If You do not accept Our Cookies, You may experience some inconvenience in your use of the Website and some features may not function properly.</div>
                <div>If You'd like to delete Cookies or instruct your web browser to delete or refuse Cookies, please visit the help pages of your web browser.</div>
                <div>
                    For the Chrome web browser, please visit this page from Google:
                    <span>https://support.google.com/accounts/answer/32050</span>
                </div>
                <div>
                    For the Internet Explorer web browser, please visit this page from Microsoft:
                    <span>http://support.microsoft.com/kb/278835</span>
                </div>
                <div>
                    For the Firefox web browser, please visit this page from Mozilla:
                    <span>https://support.mozilla.org/en-US/kb/delete-cookies-remove-info-websites-stored</span>
                </div>
                <div>
                    For the Safari web browser, please visit this page from Apple:
                    <span>https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac</span>
                </div>
                <div>For any other web browser, please visit your web browser's official web pages.</div>
            </div>
            <div class="title">More Information about Cookies</div>
            <div class="text">
                <div>You can learn more about cookies: All About Cookies.</div>
            </div>
            <div class="title">Contact Us</div>
            <div class="text">
                <div>If you have any questions about this Cookies Policy, You can contact us:</div>
                <div>
                    By visiting this page on our website:
                    <span>{{ url }}</span>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import homeHeader from './components/HomeHeaders.vue';
import { useMainStore } from '@/store'
export default {
    components: {
        homeHeader
    },
    data() {
        return {
            url: ''
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        merchantDetail() { return useMainStore().merchantDetail },
        homeImage() {
            // 服务端有可能会下发null
            // 这里进行判断为null，为null赋值为空字符串
            return this.merchantInfo.homePageImg ? this.merchantInfo.homePageImg : '';
        }
    },
    mounted() {
        this.url = window.location.origin;
    }
};
</script>
<style lang="scss" scoped>
.safeText {
    background-color: #ffffff;
    font-family: PingFang SC;
    .content {
        padding: 10px 20px;
    }
    .title {
        font-size: 21px;
        font-weight: 500;
        line-height: 29.4px;
        margin-bottom: 10px;
        color: #000000;
    }
    .text {
        font-size: 12px;
        font-weight: 400;
        line-height: 16.8px;
        margin-bottom: 10px;
        color: #333333;
        view {
            margin-bottom: 5px;
            text {
                color: #5585f5;
                cursor: pointer;
            }
        }
    }
}
</style>
