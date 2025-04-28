<template>
    <div class="sort-box" @click="toggleSort">
        <div>
            <span v-if="!tips">{{ columnName }}</span>
            <TextPopoverTips v-else :label="columnName" :value="tips" :text-tips="tips" />
        </div>
        <div class="icon-bbox">
            <feather-icon
                icon="ChevronUpIcon"
                :class="{
                    'text-blue-500': sortDesc === 'asc',
                    'text-gray-400': sortDesc !== 'asc'
                }"
                size="16"
            />
            <feather-icon
                icon="ChevronDownIcon"
                :class="{
                    'text-blue-500': sortDesc === 'desc',
                    'text-gray-400': sortDesc !== 'desc'
                }"
                size="16"
            />
        </div>
    </div>
</template>

<script>
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
export default {
    name: 'SortToggle',
    props: {
        columnValue: {
            type: String,
            default: ''
        },
        columnName: {
            type: String,
            default: ''
        },
        activeColumn: {
            type: String,
            default: ''
        },
        tips: {
            type: String,
            default: ''
        }
    },
    components: { TextPopoverTips },
    data() {
        return {
            sortDesc: ''
        };
    },
    watch: {
        activeColumn: {
            handler(newVal) {
                if (newVal !== this.columnValue) {
                    this.sortDesc = '';
                }
            }
        }
    },
    methods: {
        toggleSort() {
            if (this.sortDesc === '') {
                this.sortDesc = 'desc';
            } else if (this.sortDesc === 'desc') {
                this.sortDesc = 'asc';
            } else if (this.sortDesc === 'asc') {
                this.sortDesc = 'desc';
            }
            this.$emit('sortFun', this.columnValue, this.sortDesc);
        }
    }
};
</script>

<style lang="scss" scoped>
.sort-box {
    display: flex;
    align-items: center;
}
.icon-bbox {
    display: flex;
    flex-direction: column;
    cursor: pointer;
}
.text-blue-500 {
    color: #7367f0;
}
.text-gray-400 {
    color: #9ca3af;
}
</style>
