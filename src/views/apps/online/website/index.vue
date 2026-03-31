<template>
    <section class="website-manage-page">
        <div class="d-flex justify-content-between align-items-center mb-16">
            <div class="d-flex align-items-center">
                <feather-icon icon="ArrowLeftIcon" size="22" class="cursor-pointer mr-8" @click="goBack" />
                <h2 class="page-title mb-0">网站管理</h2>
            </div>
            <div class="d-flex align-items-center" style="gap: 12px">
                <b-button variant="outline-primary">网站二维码</b-button>
                <b-button variant="outline-primary">查看网站</b-button>
            </div>
        </div>

        <div class="template-card default-card">
            <div class="template-preview-row d-flex">
                <div class="preview-block web-preview">WEB端</div>
                <div class="preview-block h5-preview">H5端</div>
            </div>
            <div class="d-flex justify-content-between align-items-center mt-12">
                <div>
                    <div class="default-title">
                        默认模板
                        <span class="h5-tag">H5 模板</span>
                    </div>
                    <div class="create-time">添加时间 | 2023年12月9日</div>
                </div>
                <div class="d-flex align-items-center" style="gap: 12px">
                    <b-button variant="outline-primary">置 顶</b-button>
                    <b-button variant="primary" @click="goDecorate">编 辑</b-button>
                </div>
            </div>
        </div>

        <div class="template-library default-card mt-16">
            <div class="library-title">模板库</div>
            <div class="library-grid">
                <div v-for="item in templateList" :key="item.id" class="template-item">
                    <div class="template-cover"></div>
                    <div class="template-name">模板名称</div>
                    <b-button variant="outline-primary" size="sm" @click="openPreview(item)">预览</b-button>
                </div>
            </div>
        </div>

        <Modal v-model="previewVisible" title="网站管理" size="xl" hide-footer>
            <div class="preview-modal-wrap">
                <div class="d-flex justify-content-between align-items-center mb-12">
                    <div class="modal-template-name">模板名称</div>
                    <div class="d-flex align-items-center" style="gap: 8px">
                        <b-button size="sm" :variant="previewDevice === 'web' ? 'primary' : 'outline-primary'" @click="previewDevice = 'web'">
                            <feather-icon icon="MonitorIcon" size="14" class="mr-4" />
                            网页端
                        </b-button>
                        <b-button size="sm" :variant="previewDevice === 'mobile' ? 'primary' : 'outline-primary'" @click="previewDevice = 'mobile'">
                            <feather-icon icon="SmartphoneIcon" size="14" class="mr-4" />
                            手机端
                        </b-button>
                    </div>
                    <b-button size="sm" variant="primary" @click="goDecorate">应用至餐饮</b-button>
                </div>

                <div class="main-preview-area"></div>

                <div class="bottom-nav-list">
                    <div v-for="tab in previewTabs" :key="tab.key" class="bottom-nav-item" :class="{ active: activeTab === tab.key }" @click="activeTab = tab.key">
                        {{ tab.label }}
                    </div>
                </div>
            </div>
        </Modal>
    </section>
</template>

<script>
export default {
    name: 'OnlineWebsiteManage',
    data() {
        return {
            previewVisible: false,
            previewDevice: 'web',
            activeTab: 'home',
            templateList: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }],
            previewTabs: [
                { key: 'home', label: '首页' },
                { key: 'order', label: '点餐页' },
                { key: 'center', label: '个人中心' }
            ]
        };
    },
    methods: {
        goBack() {
            this.$router.push('/online');
        },
        openPreview() {
            this.previewDevice = 'web';
            this.activeTab = 'home';
            this.previewVisible = true;
        },
        goDecorate() {
            this.$router.push('/online/website/decorate');
        }
    }
};
</script>

<style lang="scss" scoped>
.website-manage-page {
    .page-title {
        font-size: 32px;
        font-weight: 700;
    }
}

.default-card {
    background: #fff;
    border: 1px solid #efefef;
    border-radius: 4px;
    padding: 16px;
}

.template-preview-row {
    gap: 20px;
}

.preview-block {
    height: 180px;
    border-radius: 8px;
    background: #f9a251;
    color: #333;
    font-size: 26px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
}

.web-preview {
    flex: 1;
}

.h5-preview {
    width: 220px;
}

.default-title {
    font-size: 20px;
    font-weight: 700;
    color: #333;
}

.h5-tag {
    display: inline-block;
    margin-left: 8px;
    border-radius: 10px;
    background: #6d5cff;
    color: #fff;
    font-size: 12px;
    padding: 2px 8px;
    vertical-align: middle;
}

.create-time {
    font-size: 14px;
    color: #999;
    margin-top: 8px;
}

.library-title {
    font-size: 24px;
    font-weight: 700;
    color: #333;
    margin-bottom: 16px;
}

.library-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 20px;
}

.template-item {
    text-align: center;
}

.template-cover {
    width: 100%;
    height: 200px;
    border: 1px solid #e7e6ff;
    background: #f3f2ff;
}

.template-name {
    font-size: 16px;
    color: #333;
    margin: 12px 0;
}

.preview-modal-wrap {
    padding: 16px;
}

.modal-template-name {
    font-size: 28px;
    color: #333;
    font-weight: 700;
}

.main-preview-area {
    width: 100%;
    height: 360px;
    background: #ffc392;
    margin-bottom: 18px;
}

.bottom-nav-list {
    display: flex;
    gap: 14px;
}

.bottom-nav-item {
    width: 180px;
    border: 1px solid #dadada;
    border-radius: 8px;
    background: #fff;
    line-height: 72px;
    text-align: center;
    color: #333;
    cursor: pointer;
}

.bottom-nav-item.active {
    border-color: #695aff;
    box-shadow: 0 0 0 1px #695aff inset;
}
</style>
