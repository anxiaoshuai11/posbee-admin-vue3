<template>
    <div class="">
        <Liner v-if="isShow" />
        <div class="radio" v-if="isShow" role="button" @click="onclick">
            <div class="radio--wrapper" :class="{ active: isChecked }">
                <img class="image" src="@/assets/images/common/icon_check.png" alt="check icon" />
            </div>
            <div class="radio--content">
                <div class="text">
                    {{ item[label] }}
                </div>
                <div class="time">
                    {{ item[time] }}
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import Liner from '@/components/Liner/Liner.vue';
export default {
    components: {
        Liner
    },
    name: 'Radio',
    props: {
        modelValue: {
            type: [Number, String],
            default: 0
        },
        item: {
            type: Object,
            default:() => ({})
        },
        label: {
            type: String,
            default: 'label'
        },
        time: {
            type: String,
            default: 'time'
        },
        isShow: {
            type: Number,
            default: 1
        }
    },
    computed: {
        isChecked() {
            return Number(this.item.id) === Number(this.modelValue);
        }
    },
    methods: {
        onclick() {
            // this.$emit('input', this.item.id);
            this.$emit('update:modelValue', this.item.id)
            this.$emit('radio-click', this.item.id);
        }
    }
};
</script>

<style lang="scss" scoped>
.radio {
    display: flex;

    &--wrapper {
        width: 18px;
        height: 18px;
        margin-right: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        border: 1.5px solid #cdcdcd;

        & > .image {
            width: 14px;
            height: 14px;
        }

        &.active {
            border: 1px solid #7469f4;
            background-color: #7469f4;
        }
    }

    &--content {
        font-size: 14px;

        & > .text {
            margin-bottom: 6px;
            font-weight: 600;
            color: #333;
        }

        & > .time {
            color: #999;

            &.active {
                color: #ff8933;
            }
        }
    }
}
</style>
