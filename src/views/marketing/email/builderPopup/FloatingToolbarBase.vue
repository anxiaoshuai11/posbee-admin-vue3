<template>
    <div v-show="visible" class="floating-toolbar" :style="{ top: `${position.top}px`, right: `${position.right}px` }">
        <div class="action-box cursor-pointer" @click="$emit('delete')">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" class="inline-block align-middle h-6 w-6">
                <path
                    d="M6.25 6.35v12.7c0 1.1.9 2 2 2h7.5c1.1 0 2-.9 2-2V6.35m-13.2 0h14.9m-4.9 0v-2.4c0-.5-.4-.9-.9-.9h-3.3c-.5 0-.9.4-.9.9v2.4"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-miterlimit="10"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                ></path>
            </svg>
        </div>
    </div>
</template>

<script>
export default {
    name: 'BaseFloatingToolbar',
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        position: {
            type: Object,
            default: () => ({ top: 0, right: -60 })
        },
        node: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {};
    }
};
</script>

<style scoped lang="scss">
.floating-toolbar {
    width: fit-content;
    position: absolute;
    background: #fff;
    border: 1px solid #ddd;
    border-radius: 10px;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
    padding: 10px 8px;
    gap: 6px;
    z-index: 100;
    animation: fadeIn 0.15s ease-out;
}

.floating-toolbar button {
    border: none;
    background: none;
    cursor: pointer;
    padding: 4px 6px;
    font-size: 14px;
    border-radius: 4px;
}

.floating-toolbar button:hover {
    background: #f3f3f3;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(5px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
.action-box {
    width: 34px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
}
.action-box:hover {
    background-color: #f0f1f2;
}
</style>
