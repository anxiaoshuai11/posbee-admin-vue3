export default [
    {
        header: 'Pages',
        icon: 'FileTextIcon',
        children: [
            {
                title: 'Account Settings',
                route: 'pages-account-setting',
                icon: 'SettingsIcon'
            },
            {
                title: 'Profile',
                route: 'pages-profile',
                icon: 'UserIcon'
            },
            {
                title: 'Faq',
                route: 'pages-faq',
                icon: 'HelpCircleIcon'
            },
            {
                title: 'Knowledge Base',
                route: 'pages-knowledge-base',
                icon: 'AlertCircleIcon'
            },
            {
                title: 'Pricing',
                route: 'pages-pricing',
                icon: 'DollarSignIcon'
            },
            {
                title: 'Blog',
                icon: 'ClipboardIcon',
                children: [
                    {
                        title: 'List',
                        route: 'pages-blog-list'
                    },
                    {
                        title: 'Detail',
                        route: { name: 'pages-blog-detail', params: { id: 1 } }
                    },
                    {
                        title: 'Edit',
                        route: { name: 'pages-blog-edit', params: { id: 1 } }
                    }
                ]
            },
            {
                title: 'Mail Templates',
                icon: 'MailIcon',
                children: [
                    {
                        title: 'Welcome',
                        href: 'https://pixinvent.com/demo/vuexy-mail-template/mail-welcome.html'
                    },
                    {
                        title: 'Reset Password',
                        href: 'https://pixinvent.com/demo/vuexy-mail-template/mail-reset-password.html'
                    },
                    {
                        title: 'Verify Email',
                        href: 'https://pixinvent.com/demo/vuexy-mail-template/mail-verify-email.html'
                    },
                    {
                        title: 'Deactivate Account',
                        href: 'https://pixinvent.com/demo/vuexy-mail-template/mail-deactivate-account.html'
                    },
                    {
                        title: 'Invoice',
                        href: 'https://pixinvent.com/demo/vuexy-mail-template/mail-invoice.html'
                    },
                    {
                        title: 'Promotional',
                        href: 'https://pixinvent.com/demo/vuexy-mail-template/mail-promotional.html'
                    }
                ]
            },
            {
                title: 'Miscellaneous',
                icon: 'FileIcon',
                children: [
                    {
                        title: 'Coming Soon',
                        route: 'misc-coming-soon',
                        target: '_blank'
                    },
                    {
                        title: 'Not Authorized',
                        route: 'misc-not-authorized',
                        target: '_blank'
                    },
                    {
                        title: 'Under Maintenance',
                        route: 'misc-under-maintenance',
                        target: '_blank'
                    },
                    {
                        title: 'Error',
                        route: 'misc-error',
                        target: '_blank'
                    }
                ]
            }
        ]
    }
];
