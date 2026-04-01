# Mobile 组件说明

## 文件位置

`src/components/MyInput/Mobile.vue`

## 组件作用

用于输入并格式化美国手机号，展示为 `+1 (XXX) XXX-XXXX`，通过 **v-model** 绑定**纯数字**手机号（不含 `+1` 与格式符号）。

## Props

- `modelValue: String`（默认 `''`）：与 `v-model` 绑定，纯数字字符串。
- `maxlength: Number`（默认 `10`）：手机号数字最大长度。
- `classStyle` / `labelStyle` / `prefixStyle` / `warningStyle` / `containerStyle` / `inputStyle`：样式对象透传。
- `placeholder: String`：占位文本。
- `showBorder: Boolean`（默认 `false`）：是否显示输入区边框。

## 事件

- `update:modelValue`：值变化（Vue 3 `v-model`）。
- `input`：同上，便于兼容仅监听 `input` 的父组件。

## 使用示例

```vue
<template>
  <Mobile v-model="phone" :showBorder="true" placeholder="请输入手机号" />
</template>

<script>
import Mobile from '@/components/MyInput/Mobile.vue';

export default {
  components: { Mobile },
  data() {
    return { phone: '' };
  }
};
</script>
```

## 注意事项

- 内部展示为带 `+1` 的格式化文本，对外始终为纯数字。
- 父组件修改 `modelValue` 时会同步到展示；与当前展示数字一致时不会重复触发无效更新。
