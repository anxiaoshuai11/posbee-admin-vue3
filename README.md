# **POSBee ReadMe.md**
### 1.Posbee-h5-admin 说明
##### 	Posbee-h5-admin 前端 商家后台页
##### 	其主要功能为前端项目 涵盖了商家后台所有的页面
### 2. 安装运行要求
#####	(1)运行前提条件
- Node.js
#####	(2)项目运行步骤
 1. 克隆项目到本地
 2. 命令行npm run serve 即可

### 3.开发要求
- 分支遵从git规范，禁止在master分支上进行开发，功能模块命名feature/功能模块名称-开发人员名称，bug修复分支命名 bugfix/功能名称-开发人员名称
### 4.代码结构说明
    +---public
    \---src
        +---@core
        |   +---app-config
        |   +---assets
        |   |   \---fonts
        |   |       \---feather
        |   |           \---fonts
        |   +---auth
        |   |   \---jwt
        |   +---comp-functions
        |   |   +---forms
        |   |   +---misc
        |   |   \---ui
        |   +---components
        |   |   +---app-auto-suggest
        |   |   +---app-collapse
        |   |   +---app-timeline
        |   |   +---app-tour
        |   |   +---b-card-actions
        |   |   +---b-card-code
        |   |   +---charts
        |   |   |   \---echart
        |   |   +---feather-icon
        |   |   +---scroll-to-top
        |   |   +---statistics-cards
        |   |   \---toastification
        |   +---directives
        |   +---layouts
        |   |   +---components
        |   |   |   +---app-customizer
        |   |   |   +---app-navbar
        |   |   |   |   \---components
        |   |   |   +---content-with-sidebar
        |   |   |   \---layout-content-renderer
        |   |   +---layout-full
        |   |   +---layout-horizontal
        |   |   |   \---components
        |   |   |       \---horizontal-nav-menu
        |   |   |           \---components
        |   |   |               +---horizontal-nav-menu-group
        |   |   |               +---horizontal-nav-menu-header-group
        |   |   |               +---horizontal-nav-menu-header-link
        |   |   |               +---horizontal-nav-menu-items
        |   |   |               \---horizontal-nav-menu-link
        |   |   \---layout-vertical
        |   |       \---components
        |   |           \---vertical-nav-menu
        |   |               \---components
        |   |                   +---sms-progress
        |   |                   +---vertical-nav-menu-group
        |   |                   +---vertical-nav-menu-header
        |   |                   +---vertical-nav-menu-items
        |   |                   \---vertical-nav-menu-link
        |   +---libs
        |   |   +---acl
        |   |   \---i18n
        |   +---mixins
        |   |   \---ui
        |   +---scss
        |   |   +---base
        |   |   |   +---bootstrap-extended
        |   |   |   |   \---mixins
        |   |   |   +---components
        |   |   |   +---core
        |   |   |   |   +---colors
        |   |   |   |   +---layouts
        |   |   |   |   +---menu
        |   |   |   |   |   \---menu-types
        |   |   |   |   \---mixins
        |   |   |   +---pages
        |   |   |   +---plugins
        |   |   |   |   +---charts
        |   |   |   |   +---extensions
        |   |   |   |   +---forms
        |   |   |   |   |   +---pickers
        |   |   |   |   |   \---select2
        |   |   |   |   +---maps
        |   |   |   |   +---tables
        |   |   |   |   \---ui
        |   |   |   \---themes
        |   |   \---vue
        |   |       +---apps
        |   |       +---bootstrap-vue
        |   |       +---libs
        |   |       \---pages
        |   \---utils
        |       \---validations
        +---@fake-db
        |   +---data
        |   |   +---apps
        |   |   +---card
        |   |   +---dashboard
        |   |   +---extensions
        |   |   +---other
        |   |   \---pages
        |   \---jwt
        +---api
        |   \---modules
        +---assets
        |   +---images
        |   |   +---avatars
        |   |   +---banner
        |   |   +---elements
        |   |   +---flags
        |   |   +---ico
        |   |   +---icons
        |   |   |   \---file-icons
        |   |   +---illustration
        |   |   +---logo
        |   |   +---misc
        |   |   +---pages
        |   |   |   +---eCommerce
        |   |   |   \---login
        |   |   +---portrait
        |   |   |   \---small
        |   |   +---profile
        |   |   |   +---post-media
        |   |   |   \---user-uploads
        |   |   +---raty
        |   |   +---slider
        |   |   \---svg
        |   \---scss
        |       \---variables
        +---auth
        |   \---jwt
        +---components
        |   \---Pagination
        +---layouts
        |   +---full
        |   +---horizontal
        |   \---vertical
        +---libs
        |   +---acl
        |   \---i18n
        |       \---locales
        +---navigation
        |   +---horizontal
        |   \---vertical
        +---router
        |   \---routes
        |       \---ui-elements
        +---store
        |   +---app
        |   +---app-config
        |   +---im
        |   +---menu
        |   +---merchant
        |   +---user
        |   \---vertical-menu
        +---utils
        \---views
            +---apps
            |   +---calendar
            |   |   +---calendar-event-handler
            |   |   \---calendar-sidebar
            |   +---chat
            |   +---checkin
            |   |   \---checkin-list
            |   +---e-commerce
            |   |   +---e-commerce-checkout
            |   |   +---e-commerce-product-details
            |   |   +---e-commerce-shop
            |   |   \---e-commerce-wishlist
            |   +---email
            |   +---feedback
            |   |   \---feedback-list
            |   +---invoice
            |   |   +---invoice-add
            |   |   +---invoice-edit
            |   |   +---invoice-list
            |   |   \---invoice-preview
            |   +---merchant
            |   |   +---merchant-add
            |   |   +---merchant-edit
            |   |   +---merchant-list
            |   |   \---merchant-view
            |   +---todo
            |   \---user
            |       +---group-message
            |       |   \---components
            |       +---users-add
            |       +---users-edit
            |       +---users-list
            |       \---users-view
            +---card
            |   +---card-action
            |   +---card-advance
            |   +---card-analytic
            |   +---card-basic
            |   \---card-statistic
            +---charts-and-maps
            |   +---charts
            |   |   +---apex-chart
            |   |   +---chartjs
            |   |   |   \---charts-components
            |   |   \---echart
            |   \---maps
            |       \---leaflet
            +---components
            |   +---alert
            |   +---aspect
            |   +---avatar
            |   +---badge
            |   +---breadcrumb
            |   +---button
            |   +---button-group
            |   +---button-toolbar
            |   +---calendar
            |   +---carousel
            |   +---collapse
            |   +---dropdown
            |   +---embed
            |   +---image
            |   +---list-group
            |   +---media
            |   +---modal
            |   +---nav
            |   +---overlay
            |   +---pagination
            |   +---pagination-nav
            |   +---pill
            |   +---pill-badge
            |   +---popover
            |   +---progress
            |   +---sidebar
            |   +---spinner
            |   +---tab
            |   +---time
            |   +---timeline
            |   +---toasts
            |   \---tooltip
            +---dashboard
            |   +---analytics
            |   \---ecommerce
            +---error
            +---extensions
            |   +---acl
            |   +---clipboard
            |   +---context-menu
            |   +---drag-drop
            |   +---i18n
            |   +---slider
            |   +---sweet-alert
            |   +---swiper
            |   +---toastification
            |   +---tour
            |   \---tree
            +---forms
            |   +---form-element
            |   |   +---autosuggest
            |   |   +---date-time-picker
            |   |   +---form-checkbox
            |   |   +---form-datepicker
            |   |   +---form-file-input
            |   |   +---form-input
            |   |   +---form-input-group
            |   |   +---form-input-mask
            |   |   +---form-radio
            |   |   +---form-rating
            |   |   +---form-select
            |   |   +---form-spinbutton
            |   |   +---form-switch
            |   |   +---form-tag
            |   |   +---form-textarea
            |   |   +---form-timepicker
            |   |   +---quill-editor
            |   |   \---vue-select
            |   +---form-layout
            |   +---form-repeater
            |   +---form-validation
            |   \---form-wizard
            +---pages
            |   +---account-setting
            |   +---authentication
            |   +---blog
            |   +---faq
            |   +---Knowledge-base
            |   +---miscellaneous
            |   +---pricing
            |   \---profile
            +---table
            |   +---bs-table
            |   \---vue-good-table
            \---ui
                +---colors
                +---feather
                +---page-layouts
                \---typography

### 5 项目联系人
#####	(1)王嘉龙 wechat：18359676122
