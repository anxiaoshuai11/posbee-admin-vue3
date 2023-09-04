<template>
    <b-dropdown
        variant="link"
        no-caret
        :right="right"
        toggle-class="p-0"
        :offset="offset"
        style="width:40px;height: 40px;"
    >
        <template #button-content>
            <svg :width="iconSize" :height="iconSize" viewBox="0 0 20 20" fill="none"
                 xmlns="http://www.w3.org/2000/svg">
                <path fill-rule="evenodd" clip-rule="evenodd"
                      d="M12 4C12 5.10457 11.1046 6 10 6C8.89543 6 8 5.10457 8 4C8 2.89543 8.89543 2 10 2C11.1046 2 12 2.89543 12 4ZM12 10C12 11.1046 11.1046 12 10 12C8.89543 12 8 11.1046 8 10C8 8.89543 8.89543 8 10 8C11.1046 8 12 8.89543 12 10ZM10 18C11.1046 18 12 17.1046 12 16C12 14.8954 11.1046 14 10 14C8.89543 14 8 14.8954 8 16C8 17.1046 8.89543 18 10 18Z"
                      :fill="fillColor"/>
            </svg>
        </template>
        <b-dropdown-item @click.stop="$emit('edit')">
            <span class="align-middle">{{$t('edit')}}</span>
        </b-dropdown-item>
        <b-dropdown-item @click.stop="$emit('delete')">
            <span class="align-middle">{{$t('remove')}}</span>
        </b-dropdown-item>
    </b-dropdown>
</template>

<script>
    export default {
        props: {
            //偏移量
            offset: {
                type: String,
                default: ''
            },
            //是否右对齐
            right: {
                type: Boolean,
                default: false
            },
            //按钮的尺寸
            iconSize: {
                type: [String, Number],
                default: '20'
            },
            //填充的颜色
            fillColor: {
                type: String,
                default: '#333333'
            }
        }
    }
</script>

<style lang="scss">

</style>
