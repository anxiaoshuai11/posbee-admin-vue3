<template>
    <div class="diy-result-main">
        <div class="welcome-container" :style="getBackgroundStyle()">
            <!-- 主要内容区域 -->
            <div class="content-wrapper">
                <!-- 标题文本 -->
                <div class="welcome-title" :style="{ color: item.welcomeTopTextColor || '#1D50E7' }">
                    {{ item.welcomeTopText }}
                </div>

                <!-- 按钮 -->
                <button
                    class="welcome-button"
                    :style="{
                        backgroundColor: item.welcomeButtonColor || '#74D428',
                        color: item.welcomeButtonTextColor || '#ffffff'
                    }"
                    v-if="item.welcomeButtonText"
                >
                    {{ item.welcomeButtonText }}
                </button>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        return {};
    },
    props: {
        item: {
            type: Object,
            default: () => {}
        }
    },
    methods: {
        // 获取背景样式
        getBackgroundStyle() {
            if (this.item.welcomeSourceImage) {
                return {
                    backgroundImage: `url(${this.item.welcomeSourceImage})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                };
            }
            return {};
        }
    }
};
</script>

<style lang="scss" scoped>
.diy-result-main {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
}

.welcome-container {
    width: 100%;
    height: 100%;
    position: relative;
    border-radius: 46px;
    overflow: hidden;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

// 内容包装器
.content-wrapper {
    position: relative;
    z-index: 10;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 40px 20px 30px;
    box-sizing: border-box;
}

// 标题样式
.welcome-title {
    font-size: 32px;
    font-weight: bold;
    text-align: center;
    margin-bottom: 20px;
    line-height: 1.2;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
    max-width: 300px;
}

// 按钮样式
.welcome-button {
    border: none;
    border-radius: 25px;
    font-size: 18px;
    font-weight: bold;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    text-transform: uppercase;
    letter-spacing: 1px;
    padding: 5px 10px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    width: 200px;
    color: #ffffff;
}

// 响应式设计
@media (max-width: 480px) {
    .welcome-container {
        height: 500px;
        max-width: 350px;
    }

    .welcome-title {
        font-size: 24px;
    }

    .welcome-button {
        width: 180px;
        height: 45px;
        font-size: 16px;
    }
}
</style>
